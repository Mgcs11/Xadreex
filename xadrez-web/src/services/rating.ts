/**
 * Beginner-friendly rating, calibration, Beginner Shield, and visual league tiers.
 */

export const BEGINNER_ELO_THRESHOLD = 800;
export const PROVISIONAL_GAMES = 10;
export const BEGINNER_FLOOR = 200;
export const MIN_ELO = 100;
export const MAX_ELO = 3000;

export type RatingMode = 'calibration' | 'beginner-shield' | 'standard';

export interface RatingTier {
  id: string;
  name: string;
  minElo: number;
  maxElo: number;
  color: string;
  beginner: boolean;
}

export interface RatingProgress {
  tier: RatingTier;
  nextTier: RatingTier | null;
  pct: number;
  pointsToNext: number;
}

export interface RatingChangeInput {
  currentElo: number;
  opponentElo: number;
  gamesPlayed: number;
  score: 0 | 0.5 | 1;
}

export interface RatingChangeResult {
  nextElo: number;
  delta: number;
  mode: RatingMode;
  note: string;
}

export const RATING_TIERS: readonly RatingTier[] = [
  { id: 'pawn-1', name: 'Peão I', minElo: 0, maxElo: 399, color: '#9c9286', beginner: true },
  { id: 'pawn-2', name: 'Peão II', minElo: 400, maxElo: 599, color: '#b49a6c', beginner: true },
  { id: 'knight', name: 'Cavalo', minElo: 600, maxElo: 799, color: '#81b64c', beginner: true },
  { id: 'bishop', name: 'Bispo', minElo: 800, maxElo: 999, color: '#4c9e82', beginner: false },
  { id: 'rook', name: 'Torre', minElo: 1000, maxElo: 1199, color: '#4a86b8', beginner: false },
  { id: 'queen', name: 'Dama', minElo: 1200, maxElo: 1499, color: '#8264b8', beginner: false },
  { id: 'nm', name: 'Mestre Nacional', minElo: 1500, maxElo: 1799, color: '#c48a2c', beginner: false },
  { id: 'fm', name: 'Mestre FIDE', minElo: 1800, maxElo: 2099, color: '#c9653f', beginner: false },
  { id: 'gm', name: 'Grande Mestre', minElo: 2100, maxElo: 3000, color: '#d8b44c', beginner: false },
] as const;

export function getRatingTier(elo: number): RatingTier {
  const found = RATING_TIERS.find((t) => elo >= t.minElo && elo <= t.maxElo);
  return found ?? (RATING_TIERS[0] as RatingTier);
}

export function getRatingProgress(elo: number): RatingProgress {
  const clamped = Math.max(MIN_ELO, Math.min(MAX_ELO, Math.round(elo)));
  const idx = RATING_TIERS.findIndex((t) => clamped >= t.minElo && clamped <= t.maxElo);
  const safeIdx = idx === -1 ? (clamped > 2100 ? RATING_TIERS.length - 1 : 0) : idx;
  const tier = RATING_TIERS[safeIdx] as RatingTier;
  const nextTier = RATING_TIERS[safeIdx + 1] ?? null;

  if (!nextTier) {
    return { tier, nextTier: null, pct: 100, pointsToNext: 0 };
  }

  const span = Math.max(1, nextTier.minElo - tier.minElo);
  const pct = Math.max(0, Math.min(100, Math.round(((clamped - tier.minElo) / span) * 100)));
  const pointsToNext = Math.max(0, nextTier.minElo - clamped);
  return { tier, nextTier, pct, pointsToNext };
}

export function isProvisionalRating(gamesPlayed: number): boolean {
  return gamesPlayed < PROVISIONAL_GAMES;
}

export function isBeginnerProtected(elo: number): boolean {
  return elo < BEGINNER_ELO_THRESHOLD;
}

export function formatRatingDisplay(elo: number, gamesPlayed: number): string {
  return isProvisionalRating(gamesPlayed) ? `${elo}?` : String(elo);
}

export function calculateRatingChange(input: RatingChangeInput): RatingChangeResult {
  const { currentElo, opponentElo, gamesPlayed, score } = input;
  const provisional = isProvisionalRating(gamesPlayed);
  const protectedBeginner = isBeginnerProtected(currentElo);

  // Dynamic K-factor: faster calibration during the first 10 matches
  let k: number;
  if (gamesPlayed < 5) k = 64;
  else if (gamesPlayed < PROVISIONAL_GAMES) k = 48;
  else if (currentElo < 1000) k = 32;
  else if (currentElo < 1600) k = 24;
  else k = 16;

  const expected = 1 / (1 + Math.pow(10, (opponentElo - currentElo) / 400));
  let rawDelta = Math.round(k * (score - expected));
  let mode: RatingMode = provisional ? 'calibration' : 'standard';
  let note = provisional ? `Calibração ${gamesPlayed + 1}/${PROVISIONAL_GAMES}` : '';

  if (protectedBeginner) {
    if (score === 0) {
      // Beginner Shield: soften losses and cap downward swing below 800 Elo
      const maxLoss = gamesPlayed < 5 ? -6 : -10;
      const softened = Math.round(rawDelta * 0.5);
      rawDelta = Math.max(maxLoss, softened);
      if (currentElo >= BEGINNER_FLOOR && currentElo + rawDelta < BEGINNER_FLOOR) {
        rawDelta = BEGINNER_FLOOR - currentElo;
      }
      mode = 'beginner-shield';
      note = 'Escudo de iniciante';
    } else if (score === 1) {
      if (opponentElo >= currentElo) {
        rawDelta = Math.round(rawDelta * 1.2);
      }
      rawDelta = Math.max(12, rawDelta);
      mode = provisional ? 'calibration' : 'beginner-shield';
      note = provisional ? `Calibração ${gamesPlayed + 1}/${PROVISIONAL_GAMES}` : 'Bônus de evolução';
    } else {
      // Draw
      if (opponentElo > currentElo) {
        rawDelta = Math.max(4, rawDelta);
      } else {
        rawDelta = Math.max(-4, rawDelta);
      }
      mode = provisional ? 'calibration' : 'beginner-shield';
      note = provisional ? `Calibração ${gamesPlayed + 1}/${PROVISIONAL_GAMES}` : 'Escudo de iniciante';
    }
  }

  let nextElo = Math.max(MIN_ELO, Math.min(MAX_ELO, currentElo + rawDelta));
  if (protectedBeginner && score === 0 && currentElo >= BEGINNER_FLOOR && nextElo < BEGINNER_FLOOR) {
    nextElo = BEGINNER_FLOOR;
  }

  return {
    nextElo,
    delta: nextElo - currentElo,
    mode,
    note,
  };
}
