import { Chess } from 'chess.js';
import type { Color, Move, PieceSymbol, PromotionPiece } from '../chess/types';
import { evaluateTopMoves, staticMaterialFor } from './chessAi';
import {
  classifyMove,
  computeMoveAccuracy,
  emptyCounts,
  type GameReviewReport,
  type ReviewedMove,
  type ReviewInputMove,
} from './moveClassifier';
import { isBookMove } from './openingBook';

const NON_PAWN_SAC_THRESHOLD = 180;

function toPromotion(p?: PieceSymbol): PromotionPiece | undefined {
  if (p === 'q' || p === 'r' || p === 'b' || p === 'n') return p;
  return undefined;
}

/**
 * Checks whether a move truly offers a piece sacrifice: after the opponent's best
 * immediate recapture (or capture of a hanging non-pawn piece), the mover sits down
 * >= 180 centipawns relative to the position before the move.
 */
function detectPieceSacrifice(input: ReviewInputMove): boolean {
  if (input.promotion) return false;
  const beforeMat = staticMaterialFor(input.fenBefore, input.color);
  const afterOwnMat = staticMaterialFor(input.fenAfter, input.color);
  const opponentColor: Color = input.color === 'w' ? 'b' : 'w';
  const beforeOppMat = staticMaterialFor(input.fenBefore, opponentColor);
  const afterOppMat = staticMaterialFor(input.fenAfter, opponentColor);
  const immediateGain = beforeOppMat - afterOppMat;

  const afterChess = new Chess(input.fenAfter);
  const captures = afterChess.moves({ verbose: true }).filter((m) => Boolean(m.captured));
  if (captures.length === 0) return false;

  const PIECE_CP: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

  // Find the most valuable piece the opponent can immediately capture after our move
  let maxLost = 0;
  for (const cap of captures) {
    if (!cap.captured) continue;
    const lost = PIECE_CP[cap.captured];
    // Favor checks on moved piece or hanging major/minor pieces
    if (cap.to === input.to && cap.captured !== 'p' && lost > maxLost) {
      maxLost = lost;
    } else if (cap.captured !== 'p' && lost - PIECE_CP[cap.piece] >= NON_PAWN_SAC_THRESHOLD) {
      maxLost = Math.max(maxLost, lost - PIECE_CP[cap.piece]);
    }
  }

  const netMaterialDrop = maxLost - immediateGain + (beforeMat - afterOwnMat);
  return maxLost >= 300 && netMaterialDrop >= NON_PAWN_SAC_THRESHOLD;
}

function isTacticalMove(input: ReviewInputMove): boolean {
  return (
    input.san.includes('+') ||
    Boolean(input.captured) ||
    Boolean(input.promotion) ||
    detectPieceSacrifice(input)
  );
}

/**
 * Evaluates every ply of a completed game using real alpha-beta searches,
 * producing per-move classifications (all 11 tiers), accuracy scores, and an evaluation curve.
 */
export function reviewGame(
  moves: readonly ReviewInputMove[],
  onProgress?: (done: number, total: number) => void,
): GameReviewReport {
  const reviewed: ReviewedMove[] = [];
  const evalCurveWhite: number[] = [0];
  const whiteCounts = emptyCounts();
  const blackCounts = emptyCounts();
  const whiteAccs: number[] = [];
  const blackAccs: number[] = [];

  let prevWhiteEval = 0;
  const total = moves.length;

  for (let i = 0; i < total; i++) {
    const move = moves[i] as ReviewInputMove;
    const moverSign = move.color === 'w' ? 1 : -1;
    const targetKey = `${move.from}${move.to}${move.promotion ?? ''}`;
    const afterChess = new Chess(move.fenAfter);
    const isMateDelivered = afterChess.isCheckmate();
    const isBook = move.plyIndex < 14 && isBookMove(move.fenBefore, move.san);

    let evalAfterMover = 0;
    let bestEvalMover = 0;
    let secondBestEvalMover = 0;
    let isOnlyLegalMove = false;
    let playedIsBest = false;
    let bestMoveObj: ReviewedMove['bestMove'] = null;
    let isPieceSacrifice = false;
    let opponentReplyGap = 0;
    let tacticalThreat = false;

    if (isBook) {
      evalAfterMover = moverSign * prevWhiteEval;
      bestEvalMover = evalAfterMover;
      secondBestEvalMover = evalAfterMover;
      playedIsBest = true;
      bestMoveObj = {
        from: move.from,
        to: move.to,
        san: move.san,
        ...(move.promotion ? { promotion: move.promotion } : {}),
      };
    } else if (isMateDelivered) {
      evalAfterMover = 29990;
      bestEvalMover = 29990;
      secondBestEvalMover = 0;
      playedIsBest = true;
      bestMoveObj = {
        from: move.from,
        to: move.to,
        san: move.san,
        ...(move.promotion ? { promotion: move.promotion } : {}),
      };
    } else {
      const analysis = evaluateTopMoves(move.fenBefore, {
        depth: 2,
        timeBudgetMs: 90,
        targetMoveKey: targetKey,
      });

      if (analysis && analysis.bestMove) {
        const bm: Move = analysis.bestMove;
        bestMoveObj = {
          from: bm.from,
          to: bm.to,
          san: bm.san,
          ...(toPromotion(bm.promotion) ? { promotion: toPromotion(bm.promotion) } : {}),
        };
        const bmKey = `${bm.from}${bm.to}${bm.promotion ?? ''}`;
        playedIsBest = bmKey === targetKey;
        bestEvalMover = analysis.bestEval;
        secondBestEvalMover = analysis.secondBestEval;
        evalAfterMover = analysis.targetEval ?? analysis.bestEval;
        isOnlyLegalMove = analysis.legalCount === 1;

        const cpLossDraft = Math.max(0, bestEvalMover - evalAfterMover);

        if (cpLossDraft <= 25 && evalAfterMover >= -50 && bestEvalMover < 750) {
          isPieceSacrifice = detectPieceSacrifice(move);
        }

        if (cpLossDraft > 25 && cpLossDraft <= 145) {
          tacticalThreat = isTacticalMove(move);
          if (tacticalThreat && !afterChess.isGameOver()) {
            const oppAnalysis = evaluateTopMoves(move.fenAfter, {
              depth: 2,
              timeBudgetMs: 55,
            });
            if (oppAnalysis && oppAnalysis.legalCount > 1) {
              opponentReplyGap = Math.max(0, oppAnalysis.bestEval - oppAnalysis.secondBestEval);
            }
          }
        }
      }
    }

    const { classification, cpLoss, comment } = classifyMove({
      san: move.san,
      isBook,
      isOnlyLegalMove,
      playedIsBest,
      bestSan: bestMoveObj?.san ?? null,
      bestEvalMover,
      secondBestEvalMover,
      evalAfterMover,
      prevEvalMover: moverSign * prevWhiteEval,
      isPieceSacrifice,
      isTacticalThreat: tacticalThreat,
      opponentReplyGap,
      isMateDelivered,
    });

    const evalAfterWhite = moverSign * evalAfterMover;
    prevWhiteEval = evalAfterWhite;
    evalCurveWhite.push(evalAfterWhite);

    const accuracy = computeMoveAccuracy(bestEvalMover, evalAfterMover, classification);
    if (move.color === 'w') {
      whiteCounts[classification] += 1;
      whiteAccs.push(accuracy);
    } else {
      blackCounts[classification] += 1;
      blackAccs.push(accuracy);
    }

    reviewed.push({
      plyIndex: move.plyIndex,
      moveNumber: move.moveNumber,
      color: move.color,
      san: move.san,
      from: move.from,
      to: move.to,
      fenBefore: move.fenBefore,
      fenAfter: move.fenAfter,
      classification,
      evalAfterWhite,
      bestMove: bestMoveObj,
      cpLoss,
      accuracy,
      comment,
    });

    if (onProgress) onProgress(i + 1, total);
  }

  const avg = (list: number[]): number =>
    list.length === 0 ? 100 : Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 10) / 10;

  return {
    moves: reviewed,
    white: { accuracy: avg(whiteAccs), counts: whiteCounts },
    black: { accuracy: avg(blackAccs), counts: blackCounts },
    evalCurveWhite,
  };
}
