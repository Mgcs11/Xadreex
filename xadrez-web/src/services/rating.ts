/**
 * Silent adaptive rating engine.
 * - All new accounts and guests start at INITIAL_ELO (300).
 * - Early matches award higher rating deltas, tapering down smoothly to 10 points per match.
 * - Consecutive losses soften the penalty, dropping down to -3 points per match on a long streak.
 * - All mechanics stay internal; callers should only expose the numeric Elo value.
 */

export const INITIAL_ELO = 300;
export const MIN_ELO = 100;
export const MAX_ELO = 3000;
export const LOSS_STREAK_THRESHOLD = 3;
export const LOSS_STREAK_DROP = 3;

export interface RatingChangeInput {
  currentElo: number;
  opponentElo: number;
  gamesPlayed: number;
  lossStreak: number;
  score: 0 | 0.5 | 1;
}

export interface RatingChangeResult {
  nextElo: number;
  delta: number;
  nextLossStreak: number;
}

export function getBasePointsPerMatch(gamesPlayed: number): number {
  if (gamesPlayed < 5) return 40;
  if (gamesPlayed < 10) return 30;
  if (gamesPlayed < 20) return 20;
  if (gamesPlayed < 30) return 15;
  return 10;
}

export function describeElo(elo: number): string {
  if (elo < 600) return 'Iniciante';
  if (elo < 900) return 'Casual';
  if (elo < 1200) return 'Intermediário';
  if (elo < 1500) return 'Avançado';
  if (elo < 1800) return 'Forte';
  if (elo < 2100) return 'Expert';
  return 'Mestre';
}

export function calculateRatingChange(input: RatingChangeInput): RatingChangeResult {
  const { currentElo, opponentElo, gamesPlayed, lossStreak, score } = input;
  const base = getBasePointsPerMatch(gamesPlayed);
  const k = base * 2;
  const expected = 1 / (1 + Math.pow(10, (opponentElo - currentElo) / 400));

  let rawDelta: number;
  let nextLossStreak: number;

  if (score === 1) {
    rawDelta = Math.round(k * (1 - expected));
    const minWin = Math.max(10, Math.round(base * 0.5));
    rawDelta = Math.max(minWin, rawDelta);
    nextLossStreak = 0;
  } else if (score === 0.5) {
    rawDelta = Math.round(k * (0.5 - expected));
    nextLossStreak = 0;
  } else {
    nextLossStreak = Math.max(0, lossStreak) + 1;
    const rawLoss = Math.round(k * -expected);
    if (lossStreak >= LOSS_STREAK_THRESHOLD) {
      rawDelta = -LOSS_STREAK_DROP;
    } else if (lossStreak === 2) {
      rawDelta = Math.max(-6, Math.round(rawLoss * 0.5));
    } else if (lossStreak === 1) {
      const cap = Math.max(10, Math.round(base * 0.7));
      rawDelta = Math.max(-cap, Math.round(rawLoss * 0.7));
    } else if (gamesPlayed < 5) {
      const cap = Math.max(10, Math.round(base * 0.5));
      rawDelta = Math.max(-cap, rawLoss);
    } else {
      rawDelta = rawLoss;
    }
    rawDelta = Math.min(-1, rawDelta);
  }

  const nextElo = Math.max(MIN_ELO, Math.min(MAX_ELO, currentElo + rawDelta));
  return {
    nextElo,
    delta: nextElo - currentElo,
    nextLossStreak,
  };
}
