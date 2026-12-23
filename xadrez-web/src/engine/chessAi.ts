import { Chess } from 'chess.js';
import type { Color, Move, PieceSymbol, PromotionPiece, Square } from '../chess/types';
import { DIFFICULTIES, type DifficultyId } from '../chess/types';
import { pickBookMove } from './openingBook';

export interface AiSearchResult {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
  san: string;
  score: number;
  depth: number;
  nodes: number;
}

// PeSTO middlegame / endgame piece values and tapered tables (from White's POV, index 0 = a8)
const MG_VALUE: Record<PieceSymbol, number> = { p: 82, n: 337, b: 365, r: 477, q: 1025, k: 0 };
const EG_VALUE: Record<PieceSymbol, number> = { p: 94, n: 281, b: 297, r: 512, q: 936, k: 0 };
const PHASE_WEIGHT: Record<PieceSymbol, number> = { p: 0, n: 1, b: 1, r: 2, q: 4, k: 0 };

const MG_PST: Record<PieceSymbol, readonly number[]> = {
  p: [
      0,   0,   0,   0,   0,   0,   0,   0,
     98, 134,  61,  95,  68, 126,  34, -11,
     -6,   7,  26,  31,  65,  56,  25, -20,
    -14,  13,   6,  21,  23,  12,  17, -23,
    -27,  -2,  -5,  12,  17,   6,  10, -25,
    -26,  -4,  -4, -10,   3,   3,  33, -12,
    -35,  -1, -20, -23, -15,  24,  38, -22,
      0,   0,   0,   0,   0,   0,   0,   0,
  ],
  n: [
   -167, -89, -34, -49,  61, -97, -15,-107,
    -73, -41,  72,  36,  23,  62,   7, -17,
    -47,  60,  37,  65,  84, 129,  73,  44,
     -9,  17,  19,  53,  37,  69,  18,  22,
    -13,   4,  16,  13,  28,  19,  21,  -8,
    -23,  -9,  12,  10,  19,  17,  25, -16,
    -29, -53, -12,  -3,  -1,  18, -14, -19,
   -105, -21, -58, -33, -17, -28, -19, -23,
  ],
  b: [
    -29,   4, -82, -37, -25, -42,   7,  -8,
    -26,  16, -18, -13,  30,  59,  18, -47,
    -16,  37,  43,  40,  35,  50,  37,  -2,
     -4,   5,  19,  50,  37,  37,   7,  -2,
     -6,  13,  13,  26,  34,  12,  10,   4,
      0,  15,  15,  15,  14,  27,  18,  10,
      4,  15,  16,   0,   7,  21,  33,   1,
    -33,  -3, -14, -21, -13, -12, -39, -21,
  ],
  r: [
     32,  42,  32,  51,  63,   9,  31,  43,
     27,  32,  58,  62,  80,  67,  26,  44,
     -5,  19,  26,  36,  17,  45,  61,  16,
    -24, -11,   7,  26,  24,  35,  -8, -20,
    -36, -26, -12,  -1,   9,  -7,   6, -23,
    -45, -25, -16, -17,   3,   0,  -5, -33,
    -44, -16, -20,  -9,  -1,  11,  -6, -71,
    -19, -13,   1,  17,  16,   7, -37, -26,
  ],
  q: [
    -28,   0,  29,  12,  59,  44,  43,  45,
    -24, -39,  -5,   1, -16,  57,  28,  54,
    -13, -17,   7,   8,  29,  56,  47,  57,
    -27, -27, -16, -16,  -1,  17,  -2,   1,
     -9, -26,  -9, -10,  -2,  -4,   3,  -3,
    -14,   2, -11,  -2,  -5,   2,  14,   5,
    -35,  -8,  11,   2,   8,  15,  -3,   1,
     -1, -18,  -9,  10, -15, -25, -31, -50,
  ],
  k: [
    -65,  23,  16, -15, -56, -34,   2,  13,
     29,  -1, -20,  -7,  -8,  -4, -38, -29,
     -9,  24,   2, -16, -20,   6,  22, -22,
    -17, -20, -12, -27, -30, -25, -14, -36,
    -49,  -1, -27, -39, -46, -44, -33, -51,
    -14, -14, -22, -46, -44, -30, -15, -27,
      1,   7,  -8, -64, -43, -16,   9,   8,
    -15,  36,  12, -54,   8, -28,  24,  14,
  ],
};

const EG_PST: Record<PieceSymbol, readonly number[]> = {
  p: [
      0,   0,   0,   0,   0,   0,   0,   0,
    178, 173, 158, 134, 147, 132, 165, 187,
     94, 100,  85,  67,  56,  53,  82,  84,
     32,  24,  13,   5,  -2,   4,  17,  17,
     13,   9,  -3,  -7,  -7,  -8,   3,  -1,
      4,   7,  -6,   1,   0,  -5,  -1,  -8,
     13,   8,   8,  10,  13,   0,   2,  -7,
      0,   0,   0,   0,   0,   0,   0,   0,
  ],
  n: [
    -58, -38, -13, -28, -31, -27, -63, -99,
    -25,  -8, -25,  -2,  -9, -25, -24, -52,
    -24, -20,  10,   9,  -1,  -9, -19, -41,
    -17,   3,  22,  22,  22,  11,   8, -18,
    -18,  -6,  16,  25,  16,  17,   4, -18,
    -23,  -3,  -1,  15,  10,  -3, -20, -22,
    -42, -20, -10,  -5,  -2, -20, -23, -44,
    -29, -51, -23, -15, -22, -18, -50, -64,
  ],
  b: [
    -14, -21, -11,  -8,  -7,  -9, -17, -24,
     -8,  -4,   7, -12,  -3, -13,  -4, -14,
      2,  -8,   0,  -1,  -2,   6,   0,   4,
     -3,   9,  12,   9,  14,  10,   3,   2,
     -6,   3,  13,  19,   7,  10,  -3,  -9,
    -12,  -3,   8,  10,  13,   3,  -7, -15,
    -14, -18,  -7,  -1,   4,  -9, -15, -27,
    -23,  -9, -23,  -5,  -9, -16,  -5, -17,
  ],
  r: [
     13,  10,  18,  15,  12,  12,   8,   5,
     11,  13,  13,  11,  -3,   3,   8,   3,
      7,   7,   7,   5,   4,  -3,  -5,  -3,
      4,   3,  13,   1,   2,   1,  -1,   2,
      3,   5,   8,   4,  -5,  -6,  -8, -11,
     -4,   0,  -5,  -1,  -7, -12,  -8, -16,
     -6,  -6,   0,   2,  -9,  -9, -11,  -3,
     -9,   2,   3,  -1,  -5, -13,   4, -20,
  ],
  q: [
     -9,  22,  22,  27,  27,  19,  10,  20,
    -17,  20,  32,  41,  58,  25,  30,   0,
    -20,   6,   9,  49,  47,  35,  19,   9,
      3,  22,  24,  45,  57,  40,  57,  36,
    -18,  28,  19,  47,  31,  34,  39,  23,
    -16, -27,  15,   6,   9,  17,  10,   5,
    -22, -23, -30, -16, -16, -23, -36, -32,
    -33, -28, -22, -43,  -5, -32, -20, -41,
  ],
  k: [
    -74, -35, -18, -18, -11,  15,   4, -17,
    -12,  17,  14,  17,  17,  38,  23,  11,
     10,  17,  23,  15,  20,  45,  44,  13,
     -8,  22,  24,  27,  26,  33,  26,   3,
    -18,  -4,  21,  24,  27,  23,   9, -11,
    -19,  -3,  11,  21,  23,  16,   7,  -9,
    -27, -11,   4,  13,  14,   4,  -5, -17,
    -53, -34, -21, -11, -28, -14, -24, -43,
  ],
};

const MATE_SCORE = 30000;
const INF = 100000;

interface SearchContext {
  nodes: number;
  deadline: number;
  aborted: boolean;
  killers: string[][];
}

function evaluatePosition(chess: Chess): number {
  let mgWhite = 0;
  let mgBlack = 0;
  let egWhite = 0;
  let egBlack = 0;
  let phase = 0;
  let whiteBishops = 0;
  let blackBishops = 0;

  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    const row = board[r];
    if (!row) continue;
    for (let c = 0; c < 8; c++) {
      const piece = row[c];
      if (!piece) continue;
      const idx = piece.color === 'w' ? r * 8 + c : (7 - r) * 8 + c;
      const mgPst = MG_PST[piece.type][idx] ?? 0;
      const egPst = EG_PST[piece.type][idx] ?? 0;
      const mg = MG_VALUE[piece.type] + mgPst;
      const eg = EG_VALUE[piece.type] + egPst;
      phase += PHASE_WEIGHT[piece.type];

      if (piece.color === 'w') {
        mgWhite += mg;
        egWhite += eg;
        if (piece.type === 'b') whiteBishops += 1;
      } else {
        mgBlack += mg;
        egBlack += eg;
        if (piece.type === 'b') blackBishops += 1;
      }
    }
  }

  // Bishop pair bonus
  if (whiteBishops >= 2) {
    mgWhite += 30;
    egWhite += 45;
  }
  if (blackBishops >= 2) {
    mgBlack += 30;
    egBlack += 45;
  }

  const mgScore = mgWhite - mgBlack;
  const egScore = egWhite - egBlack;
  const mgPhase = Math.min(24, phase);
  const egPhase = 24 - mgPhase;
  const tapered = Math.round((mgScore * mgPhase + egScore * egPhase) / 24);

  return chess.turn() === 'w' ? tapered : -tapered;
}

function moveKey(m: Move): string {
  return `${m.from}${m.to}${m.promotion ?? ''}`;
}

function scoreMoveOrder(m: Move, ply: number, pvMove: string | null, killers: string[][]): number {
  const key = moveKey(m);
  if (pvMove && key === pvMove) return 100000;
  let score = 0;
  if (m.captured) {
    score += 10000 + (MG_VALUE[m.captured] * 10 - MG_VALUE[m.piece]);
  }
  if (m.promotion) {
    score += 9000 + MG_VALUE[m.promotion];
  }
  const kRow = killers[ply];
  if (kRow && (kRow[0] === key || kRow[1] === key)) {
    score += 5000;
  }
  if (m.flags.includes('k') || m.flags.includes('q')) {
    score += 300;
  }
  return score;
}

function checkDeadline(ctx: SearchContext): void {
  if ((ctx.nodes & 1023) === 0 && performance.now() >= ctx.deadline) {
    ctx.aborted = true;
  }
}

function quiescence(chess: Chess, alpha: number, beta: number, ctx: SearchContext, qDepth: number): number {
  ctx.nodes += 1;
  checkDeadline(ctx);
  if (ctx.aborted) return 0;

  if (chess.isCheckmate()) return -MATE_SCORE;
  if (chess.isDraw()) return 0;

  const standPat = evaluatePosition(chess);
  if (standPat >= beta) return beta;
  let bestAlpha = Math.max(alpha, standPat);
  if (qDepth >= 4) return bestAlpha;

  const captures = chess
    .moves({ verbose: true })
    .filter((m) => Boolean(m.captured) || Boolean(m.promotion));
  captures.sort(
    (a, b) =>
      scoreMoveOrder(b, 0, null, ctx.killers) - scoreMoveOrder(a, 0, null, ctx.killers),
  );

  for (const move of captures) {
    chess.move(move);
    const score = -quiescence(chess, -beta, -bestAlpha, ctx, qDepth + 1);
    chess.undo();
    if (ctx.aborted) return 0;
    if (score >= beta) return beta;
    if (score > bestAlpha) bestAlpha = score;
  }

  return bestAlpha;
}

function negamax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
  ctx: SearchContext,
): number {
  ctx.nodes += 1;
  checkDeadline(ctx);
  if (ctx.aborted) return 0;

  if (chess.isCheckmate()) return -MATE_SCORE + ply;
  if (chess.isDraw()) return 0;

  if (depth <= 0) {
    return quiescence(chess, alpha, beta, ctx, 0);
  }

  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return 0;

  moves.sort(
    (a, b) =>
      scoreMoveOrder(b, ply, null, ctx.killers) - scoreMoveOrder(a, ply, null, ctx.killers),
  );

  let bestAlpha = alpha;
  for (const move of moves) {
    chess.move(move);
    const score = -negamax(chess, depth - 1, -beta, -bestAlpha, ply + 1, ctx);
    chess.undo();
    if (ctx.aborted) return 0;

    if (score >= beta) {
      if (!move.captured) {
        const slot = ctx.killers[ply] ?? [];
        const key = moveKey(move);
        if (slot[0] !== key) {
          slot[1] = slot[0] ?? '';
          slot[0] = key;
          ctx.killers[ply] = slot;
        }
      }
      return beta;
    }
    if (score > bestAlpha) bestAlpha = score;
  }

  return bestAlpha;
}

function toPromotion(p?: PieceSymbol): PromotionPiece | undefined {
  if (p === 'q' || p === 'r' || p === 'b' || p === 'n') return p;
  return undefined;
}

export function findBestMove(fen: string, difficultyId: DifficultyId): AiSearchResult | null {
  const cfg = DIFFICULTIES[difficultyId];
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  const firstMove = legalMoves[0] as Move;
  if (legalMoves.length === 1) {
    return {
      from: firstMove.from,
      to: firstMove.to,
      promotion: toPromotion(firstMove.promotion),
      san: firstMove.san,
      score: 0,
      depth: 1,
      nodes: 1,
    };
  }

  // Opening book lookup for stronger levels
  if (cfg.useBook) {
    const bookSan = pickBookMove(fen);
    if (bookSan) {
      const bookMatch = legalMoves.find((m) => m.san === bookSan);
      if (bookMatch) {
        return {
          from: bookMatch.from,
          to: bookMatch.to,
          promotion: toPromotion(bookMatch.promotion),
          san: bookMatch.san,
          score: 0,
          depth: 0,
          nodes: 1,
        };
      }
    }
  }

  const ctx: SearchContext = {
    nodes: 0,
    deadline: performance.now() + cfg.timeBudgetMs,
    aborted: false,
    killers: [],
  };

  let bestMove: Move = firstMove;
  let bestScore = -INF;
  let completedDepth = 0;
  let pvKey: string | null = null;
  let rootScores: Array<{ move: Move; score: number }> = [];

  for (let depth = 1; depth <= cfg.depth; depth++) {
    const ordered = legalMoves
      .slice()
      .sort(
        (a, b) =>
          scoreMoveOrder(b, 0, pvKey, ctx.killers) - scoreMoveOrder(a, 0, pvKey, ctx.killers),
      );

    let iterBestMove: Move = ordered[0] as Move;
    let iterBestScore = -INF;
    let alpha = -INF;
    const beta = INF;
    const needExactRootScores = cfg.noiseCentipawns > 0 || cfg.blunderRate > 0;
    const currentScores: Array<{ move: Move; score: number }> = [];

    for (const move of ordered) {
      chess.move(move);
      const searchAlpha = needExactRootScores ? -INF : alpha;
      const score = -negamax(chess, depth - 1, -beta, -searchAlpha, 1, ctx);
      chess.undo();

      if (ctx.aborted) break;

      currentScores.push({ move, score });
      if (score > iterBestScore) {
        iterBestScore = score;
        iterBestMove = move;
      }
      if (!needExactRootScores && score > alpha) alpha = score;
    }

    if (ctx.aborted) break;

    bestMove = iterBestMove;
    bestScore = iterBestScore;
    pvKey = moveKey(iterBestMove);
    rootScores = currentScores;
    completedDepth = depth;

    // Found forced mate — stop searching early
    if (Math.abs(bestScore) >= MATE_SCORE - 50) break;
  }

  // Lower difficulties intentionally inject calibrated noise or occasional suboptimal moves
  if (rootScores.length > 1 && (cfg.noiseCentipawns > 0 || cfg.blunderRate > 0)) {
    const isForcedMate = bestScore >= MATE_SCORE - 50;
    if (!isForcedMate) {
      if (cfg.blunderRate > 0 && Math.random() < cfg.blunderRate) {
        const sorted = rootScores.slice().sort((a, b) => b.score - a.score);
        const start = Math.floor(sorted.length * 0.45);
        const pool = sorted.slice(start);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) {
          bestMove = pick.move;
          bestScore = pick.score;
        }
      } else if (cfg.noiseCentipawns > 0) {
        const noisy = rootScores.map((item) => ({
          move: item.move,
          score: item.score,
          noisyScore: item.score + (Math.random() * 2 - 1) * cfg.noiseCentipawns,
        }));
        noisy.sort((a, b) => b.noisyScore - a.noisyScore);
        const pick = noisy[0];
        if (pick) {
          bestMove = pick.move;
          bestScore = pick.score;
        }
      }
    }
  }

  return {
    from: bestMove.from,
    to: bestMove.to,
    promotion: toPromotion(bestMove.promotion),
    san: bestMove.san,
    score: bestScore,
    depth: completedDepth,
    nodes: ctx.nodes,
  };
}

export interface TopMovesAnalysis {
  bestMove: Move | null;
  bestEval: number;
  secondBestEval: number;
  targetEval: number | null;
  legalCount: number;
}

/**
 * Returns raw static material (centipawns) for a color (excluding king).
 * Used by the post-game reviewer to spot real piece sacrifices.
 */
export function staticMaterialFor(fen: string, color: Color): number {
  const chess = new Chess(fen);
  let total = 0;
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell && cell.color === color) {
        total += MG_VALUE[cell.type];
      }
    }
  }
  return total;
}

/**
 * Evaluates the best move, second-best move, and (optionally) a specific target move
 * using exact open-window root searches so cpLoss and gap metrics are reliable.
 */
export function evaluateTopMoves(
  fen: string,
  opts?: { depth?: number; timeBudgetMs?: number; targetMoveKey?: string },
): TopMovesAnalysis | null {
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  const depth = opts?.depth ?? 2;
  const timeBudgetMs = opts?.timeBudgetMs ?? 90;
  const targetMoveKey = opts?.targetMoveKey;

  if (legalMoves.length === 1) {
    const only = legalMoves[0] as Move;
    chess.move(only);
    const score = chess.isCheckmate() ? MATE_SCORE - 1 : chess.isDraw() ? 0 : -evaluatePosition(chess);
    chess.undo();
    return {
      bestMove: only,
      bestEval: score,
      secondBestEval: score,
      targetEval: score,
      legalCount: 1,
    };
  }

  const ctx: SearchContext = {
    nodes: 0,
    deadline: performance.now() + timeBudgetMs,
    aborted: false,
    killers: [],
  };

  const ordered = legalMoves
    .slice()
    .sort((a, b) => scoreMoveOrder(b, 0, targetMoveKey ?? null, ctx.killers) - scoreMoveOrder(a, 0, targetMoveKey ?? null, ctx.killers));

  let targetEval: number | null = null;
  let anyCompleted = false;

  const evalSingle = (move: Move, d: number): number => {
    chess.move(move);
    const s = -negamax(chess, d - 1, -INF, INF, 1, ctx);
    chess.undo();
    return s;
  };

  // Run fast depth-1 baseline so even if time runs out at depth 2 we still have valid scores
  const d1Scores: Array<{ move: Move; score: number }> = [];
  for (const move of ordered) {
    chess.move(move);
    const s = chess.isCheckmate() ? MATE_SCORE - 1 : chess.isDraw() ? 0 : -evaluatePosition(chess);
    chess.undo();
    d1Scores.push({ move, score: s });
  }
  d1Scores.sort((a, b) => b.score - a.score);
  let bestMove = (d1Scores[0] as { move: Move; score: number }).move;
  let bestEval = (d1Scores[0] as { move: Move; score: number }).score;
  let secondBestEval = (d1Scores[1] as { move: Move; score: number }).score;
  if (targetMoveKey) {
    const found = d1Scores.find((item) => moveKey(item.move) === targetMoveKey);
    if (found) targetEval = found.score;
  }

  if (depth >= 2) {
    const shortlist = d1Scores.slice(0, 10).map((item) => item.move);
    if (targetMoveKey && !shortlist.some((m) => moveKey(m) === targetMoveKey)) {
      const targetMove = legalMoves.find((m) => moveKey(m) === targetMoveKey);
      if (targetMove) shortlist.push(targetMove);
    }

    const d2Scores: Array<{ move: Move; score: number }> = [];
    for (const move of shortlist) {
      const s = evalSingle(move, depth);
      if (ctx.aborted) break;
      d2Scores.push({ move, score: s });
    }

    if (!ctx.aborted && d2Scores.length >= 2) {
      d2Scores.sort((a, b) => b.score - a.score);
      bestMove = (d2Scores[0] as { move: Move; score: number }).move;
      bestEval = (d2Scores[0] as { move: Move; score: number }).score;
      secondBestEval = (d2Scores[1] as { move: Move; score: number }).score;
      if (targetMoveKey) {
        const found = d2Scores.find((item) => moveKey(item.move) === targetMoveKey);
        if (found) targetEval = found.score;
      }
      anyCompleted = true;
    }
  }

  void anyCompleted;
  return {
    bestMove,
    bestEval,
    secondBestEval,
    targetEval,
    legalCount: legalMoves.length,
  };
}
