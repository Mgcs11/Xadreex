import type { Color, Move, PieceSymbol, Square } from 'chess.js';

export type { Color, Move, PieceSymbol, Square };

export type GameMode = 'ai' | 'pvp' | 'online';

export type DifficultyId = 'beginner' | 'casual' | 'intermediate' | 'advanced' | 'expert';

export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

export type GameOverType =
  | 'checkmate'
  | 'stalemate'
  | 'threefold'
  | 'fifty-move'
  | 'insufficient'
  | 'timeout'
  | 'resign';

export interface GameOverState {
  type: GameOverType;
  winner?: Color;
  reason: string;
}

export interface BoardPiece {
  color: Color;
  type: PieceSymbol;
}

export interface MoveRecord {
  plyIndex: number;
  moveNumber: number;
  color: Color;
  san: string;
  from: Square;
  to: Square;
  flags: string;
  captured?: PieceSymbol;
  promotion?: PieceSymbol;
}

export interface PositionSnapshot {
  fen: string;
  turn: Color;
  lastMove: { from: Square; to: Square } | null;
  inCheck: boolean;
  gameOver: GameOverState | null;
  clocks: Record<Color, number>;
}

export interface ClockSnapshot {
  w: number;
  b: number;
  enabled: boolean;
  running: boolean;
  paused: boolean;
  activeColor: Color | null;
}

export interface PgnMetadata {
  event?: string;
  site?: string;
  white?: string;
  black?: string;
  date?: string;
}

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  elo: number;
  depth: number;
  timeBudgetMs: number;
  noiseCentipawns: number;
  blunderRate: number;
  useBook: boolean;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  beginner: {
    id: 'beginner',
    label: 'Iniciante',
    elo: 400,
    depth: 1,
    timeBudgetMs: 120,
    noiseCentipawns: 220,
    blunderRate: 0.25,
    useBook: false,
  },
  casual: {
    id: 'casual',
    label: 'Casual',
    elo: 800,
    depth: 2,
    timeBudgetMs: 220,
    noiseCentipawns: 110,
    blunderRate: 0.08,
    useBook: false,
  },
  intermediate: {
    id: 'intermediate',
    label: 'Intermediário',
    elo: 1200,
    depth: 3,
    timeBudgetMs: 380,
    noiseCentipawns: 45,
    blunderRate: 0.02,
    useBook: true,
  },
  advanced: {
    id: 'advanced',
    label: 'Avançado',
    elo: 1600,
    depth: 4,
    timeBudgetMs: 650,
    noiseCentipawns: 15,
    blunderRate: 0,
    useBook: true,
  },
  expert: {
    id: 'expert',
    label: 'Expert',
    elo: 2000,
    depth: 5,
    timeBudgetMs: 950,
    noiseCentipawns: 0,
    blunderRate: 0,
    useBook: true,
  },
};

export const PIECE_NAMES_PT: Record<PieceSymbol, string> = {
  p: 'Peão',
  n: 'Cavalo',
  b: 'Bispo',
  r: 'Torre',
  q: 'Rainha',
  k: 'Rei',
};

export const MATERIAL_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

export const FILES: readonly string[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS: readonly string[] = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;
