import type { Color, PieceSymbol, PromotionPiece, Square } from '../chess/types';

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'tricky'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder'
  | 'miss';

export type ClassificationIconKey = 'text' | 'star' | 'book' | 'checkCircle' | 'check' | 'tricky' | 'missX';

export interface ClassificationMeta {
  id: MoveClassification;
  label: string;
  symbol: string;
  iconKey: ClassificationIconKey;
  color: string;
  ink: string;
  description: string;
}

export const CLASSIFICATION_ORDER: readonly MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'tricky',
  'inaccuracy',
  'mistake',
  'blunder',
  'miss',
] as const;

export const CLASSIFICATION_META: Record<MoveClassification, ClassificationMeta> = {
  brilliant: {
    id: 'brilliant',
    label: 'Brilhante',
    symbol: '!!',
    iconKey: 'text',
    color: '#38bdf8',
    ink: '#071c26',
    description: 'Sacrifício de peça que mantém ou melhora a posição',
  },
  great: {
    id: 'great',
    label: 'Ótimo lance',
    symbol: '!',
    iconKey: 'text',
    color: '#4a90e2',
    ink: '#f6f8fc',
    description: 'Lance crítico que salva a posição ou é a única boa opção',
  },
  best: {
    id: 'best',
    label: 'Melhor',
    symbol: '★',
    iconKey: 'star',
    color: '#5d8c38',
    ink: '#f5f8f2',
    description: 'Escolha principal do motor para esta posição',
  },
  excellent: {
    id: 'excellent',
    label: 'Excelente',
    symbol: '+',
    iconKey: 'checkCircle',
    color: '#7fa852',
    ink: '#101a08',
    description: 'Quase tão forte quanto o melhor lance, com perda mínima',
  },
  good: {
    id: 'good',
    label: 'Bom',
    symbol: '✓',
    iconKey: 'check',
    color: '#a3c977',
    ink: '#131f08',
    description: 'Lance sólido que mantém o equilíbrio, com opções mais precisas',
  },
  book: {
    id: 'book',
    label: 'Teórico',
    symbol: 'L',
    iconKey: 'book',
    color: '#a8825a',
    ink: '#1a120a',
    description: 'Jogada padrão da teoria de aberturas',
  },
  tricky: {
    id: 'tricky',
    label: 'Complicado',
    symbol: '~',
    iconKey: 'tricky',
    color: '#a486d9',
    ink: '#170f26',
    description: 'Ameaça ou sacrifício que exige resposta precisa do oponente',
  },
  inaccuracy: {
    id: 'inaccuracy',
    label: 'Imprecisão',
    symbol: '?!',
    iconKey: 'text',
    color: '#e5b84b',
    ink: '#211804',
    description: 'Desperdiça uma pequena parte da vantagem',
  },
  mistake: {
    id: 'mistake',
    label: 'Erro',
    symbol: '?',
    iconKey: 'text',
    color: '#e07b39',
    ink: '#210f04',
    description: 'Piora claramente a posição',
  },
  blunder: {
    id: 'blunder',
    label: 'Gafe',
    symbol: '??',
    iconKey: 'text',
    color: '#d94b4b',
    ink: '#fff5f5',
    description: 'Erro grave que entrega material importante ou permite mate',
  },
  miss: {
    id: 'miss',
    label: 'Chance perdida',
    symbol: '×',
    iconKey: 'missX',
    color: '#e86f51',
    ink: '#210b06',
    description: 'Deixou passar punição ou vantagem decisiva',
  },
};

export interface ReviewInputMove {
  plyIndex: number;
  moveNumber: number;
  color: Color;
  san: string;
  from: Square;
  to: Square;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  promotion?: PromotionPiece;
  fenBefore: string;
  fenAfter: string;
}

export interface ReviewedMove {
  plyIndex: number;
  moveNumber: number;
  color: Color;
  san: string;
  from: Square;
  to: Square;
  fenBefore: string;
  fenAfter: string;
  classification: MoveClassification;
  /** Evaluation after the move from WHITE's perspective (centipawns, ±30000 for mate). */
  evalAfterWhite: number;
  /** Best engine move before this move was played. */
  bestMove: { from: Square; to: Square; san: string; promotion?: PromotionPiece } | null;
  /** Centipawn loss (>= 0) compared to the best move in the position. */
  cpLoss: number;
  /** Move accuracy percentage (0–100). */
  accuracy: number;
  /** Short Portuguese explanation for the reviewer card. */
  comment: string;
}

export type ClassificationCounts = Record<MoveClassification, number>;

export interface PlayerReviewSummary {
  accuracy: number;
  counts: ClassificationCounts;
}

export interface GameReviewReport {
  moves: ReviewedMove[];
  white: PlayerReviewSummary;
  black: PlayerReviewSummary;
  /** Evaluation series starting at index 0 (initial position), White's perspective. */
  evalCurveWhite: number[];
}

export function emptyCounts(): ClassificationCounts {
  return {
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    book: 0,
    tricky: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0,
    miss: 0,
  };
}

/**
 * Converts centipawn evaluation (mover's perspective) to win probability [0..100].
 */
export function winProbability(cp: number): number {
  const clamped = Math.max(-2000, Math.min(2000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

export function formatEvalLabel(evalWhite: number): string {
  if (Math.abs(evalWhite) >= 20000) {
    return evalWhite > 0 ? '+M' : '-M';
  }
  const pawns = evalWhite / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

export function computeMoveAccuracy(
  bestEvalMover: number,
  evalAfterMover: number,
  classification: MoveClassification,
): number {
  if (classification === 'book' || classification === 'brilliant' || classification === 'great' || classification === 'best') {
    return 100;
  }
  const wpBefore = winProbability(bestEvalMover);
  const wpAfter = winProbability(evalAfterMover);
  const wpLoss = Math.max(0, wpBefore - wpAfter);
  const acc = 103.1668 * Math.exp(-0.04354 * wpLoss) - 3.1669;
  return Math.max(0, Math.min(100, Math.round(acc)));
}

export interface ClassifyMoveInput {
  san: string;
  isBook: boolean;
  isOnlyLegalMove: boolean;
  playedIsBest: boolean;
  bestSan: string | null;
  bestEvalMover: number;
  secondBestEvalMover: number;
  evalAfterMover: number;
  prevEvalMover: number;
  isPieceSacrifice: boolean;
  isTacticalThreat: boolean;
  opponentReplyGap: number;
  isMateDelivered: boolean;
}

const MATE_THRESHOLD = 20000;

export function classifyMove(input: ClassifyMoveInput): {
  classification: MoveClassification;
  cpLoss: number;
  comment: string;
} {
  if (input.isBook) {
    return {
      classification: 'book',
      cpLoss: 0,
      comment: `${input.san} segue a teoria clássica de aberturas`,
    };
  }

  if (input.isMateDelivered) {
    return {
      classification: 'best',
      cpLoss: 0,
      comment: `${input.san} encerra a partida em xeque-mate`,
    };
  }

  const cpLoss = Math.max(0, input.bestEvalMover - input.evalAfterMover);
  const secondBestGap = Math.max(0, input.bestEvalMover - input.secondBestEvalMover);
  const bestHint = input.bestSan && !input.playedIsBest ? `O melhor era ${input.bestSan}` : '';

  // 1. Brilliant: true piece sacrifice maintaining or improving the position
  if (
    input.isPieceSacrifice &&
    cpLoss <= 25 &&
    input.evalAfterMover >= -50 &&
    input.bestEvalMover < 750 &&
    !input.isOnlyLegalMove
  ) {
    return {
      classification: 'brilliant',
      cpLoss,
      comment: `${input.san} sacrifica material mantendo uma posição forte`,
    };
  }

  // 2. Blunder: allows forced mate or drops >320cp
  if (
    (input.evalAfterMover <= -MATE_THRESHOLD && input.bestEvalMover > -MATE_THRESHOLD) ||
    cpLoss > 320
  ) {
    const comment =
      input.evalAfterMover <= -MATE_THRESHOLD
        ? `${input.san} permite xeque-mate forçado${bestHint ? ` · ${bestHint}` : ''}`
        : `${input.san} entrega grande vantagem material ou posicional${bestHint ? ` · ${bestHint}` : ''}`;
    return { classification: 'blunder', cpLoss, comment };
  }

  // 3. Miss: missed forced mate or decisive winning punishment
  const missedMate = input.bestEvalMover >= MATE_THRESHOLD && input.evalAfterMover < MATE_THRESHOLD;
  const missedDecisive =
    input.bestEvalMover >= 220 && input.evalAfterMover >= -80 && cpLoss >= 150;
  if (missedMate || missedDecisive) {
    const comment = missedMate
      ? `${input.san} deixou passar um mate forçado${bestHint ? ` · ${bestHint}` : ''}`
      : `${input.san} deixou escapar uma chance decisiva${bestHint ? ` · ${bestHint}` : ''}`;
    return { classification: 'miss', cpLoss, comment };
  }

  // 4. Great move: critical only-move or rescues/turns a tough position
  const savesOrTurns = input.prevEvalMover <= -120 && input.evalAfterMover >= -60;
  const uniqueWinning = secondBestGap >= 150 && input.evalAfterMover >= -40;
  if (
    !input.isOnlyLegalMove &&
    cpLoss <= 15 &&
    (uniqueWinning || (savesOrTurns && secondBestGap >= 100))
  ) {
    return {
      classification: 'great',
      cpLoss,
      comment: savesOrTurns
        ? `${input.san} vira uma posição difícil`
        : `${input.san} é praticamente a única boa resposta aqui`,
    };
  }

  // 5. Best move
  if (input.playedIsBest || cpLoss <= 10) {
    return {
      classification: 'best',
      cpLoss: Math.min(cpLoss, 10),
      comment: `${input.san} foi a melhor escolha na posição`,
    };
  }

  // 6. Tricky: sharp threat or sacrifice with narrow opponent response window
  if (input.isTacticalThreat && cpLoss > 25 && cpLoss <= 145 && input.opponentReplyGap >= 180) {
    return {
      classification: 'tricky',
      cpLoss,
      comment: `${input.san} cria um problema tático difícil para o oponente${bestHint ? ` · ${bestHint}` : ''}`,
    };
  }

  // 7. Excellent
  if (cpLoss <= 35) {
    return {
      classification: 'excellent',
      cpLoss,
      comment: `${input.san} mantém quase toda a avaliação${bestHint ? ` · ${bestHint}` : ''}`,
    };
  }

  // 8. Good
  if (cpLoss <= 85) {
    return {
      classification: 'good',
      cpLoss,
      comment: `${input.san} é sólido${bestHint ? ` · ${bestHint}` : ''}`,
    };
  }

  // 9. Inaccuracy
  if (cpLoss <= 165) {
    return {
      classification: 'inaccuracy',
      cpLoss,
      comment: `${input.san} desperdiça parte da vantagem${bestHint ? ` · ${bestHint}` : ''}`,
    };
  }

  // 10. Mistake
  return {
    classification: 'mistake',
    cpLoss,
    comment: `${input.san} piora claramente a posição${bestHint ? ` · ${bestHint}` : ''}`,
  };
}
