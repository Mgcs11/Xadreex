import { describe, expect, it } from 'vitest';
import {
  BEGINNER_FLOOR,
  calculateRatingChange,
  formatRatingDisplay,
  getRatingProgress,
  getRatingTier,
  isBeginnerProtected,
  isProvisionalRating,
  RATING_TIERS,
} from '../src/services/rating';

describe('Sistema de rating para iniciantes, calibração e ligas', () => {
  it('mapeia todas as 9 ligas visuais e calcula progresso até a próxima', () => {
    expect(RATING_TIERS).toHaveLength(9);
    expect(getRatingTier(250).name).toBe('Peão I');
    expect(getRatingTier(400).name).toBe('Peão II');
    expect(getRatingTier(700).name).toBe('Cavalo');
    expect(getRatingTier(850).name).toBe('Bispo');
    expect(getRatingTier(1050).name).toBe('Torre');
    expect(getRatingTier(1350).name).toBe('Dama');
    expect(getRatingTier(1600).name).toBe('Mestre Nacional');
    expect(getRatingTier(1950).name).toBe('Mestre FIDE');
    expect(getRatingTier(2200).name).toBe('Grande Mestre');

    const p = getRatingProgress(500);
    expect(p.tier.name).toBe('Peão II');
    expect(p.nextTier?.name).toBe('Cavalo');
    expect(p.pointsToNext).toBe(100);
    expect(p.pct).toBe(50);

    const max = getRatingProgress(2400);
    expect(max.nextTier).toBeNull();
    expect(max.pct).toBe(100);
  });

  it('exibe ponto de interrogação (?) durante as 10 primeiras partidas de calibração', () => {
    expect(isProvisionalRating(0)).toBe(true);
    expect(isProvisionalRating(9)).toBe(true);
    expect(isProvisionalRating(10)).toBe(false);
    expect(formatRatingDisplay(400, 0)).toBe('400?');
    expect(formatRatingDisplay(1200, 10)).toBe('1200');
    expect(isBeginnerProtected(799)).toBe(true);
    expect(isBeginnerProtected(800)).toBe(false);
  });

  it('aplica Escudo de Iniciante abaixo de 800 Elo (suaviza derrotas e respeita piso 200)', () => {
    const earlyLoss = calculateRatingChange({
      currentElo: 400,
      opponentElo: 400,
      gamesPlayed: 1,
      score: 0,
    });
    expect(earlyLoss.mode).toBe('beginner-shield');
    expect(earlyLoss.note).toBe('Escudo de iniciante');
    expect(earlyLoss.delta).toBeGreaterThanOrEqual(-6);

    const laterLoss = calculateRatingChange({
      currentElo: 600,
      opponentElo: 600,
      gamesPlayed: 7,
      score: 0,
    });
    expect(laterLoss.mode).toBe('beginner-shield');
    expect(laterLoss.delta).toBeGreaterThanOrEqual(-10);

    const floorLoss = calculateRatingChange({
      currentElo: 202,
      opponentElo: 100,
      gamesPlayed: 8,
      score: 0,
    });
    expect(floorLoss.nextElo).toBe(BEGINNER_FLOOR);
  });

  it('concede bônus de evolução em vitórias e protege empates contra oponentes mais fortes', () => {
    const win = calculateRatingChange({
      currentElo: 400,
      opponentElo: 400,
      gamesPlayed: 2,
      score: 1,
    });
    expect(win.mode).toBe('calibration');
    expect(win.note).toBe('Calibração 3/10');
    expect(win.delta).toBeGreaterThanOrEqual(12);

    const drawStronger = calculateRatingChange({
      currentElo: 500,
      opponentElo: 900,
      gamesPlayed: 12,
      score: 0.5,
    });
    expect(drawStronger.delta).toBeGreaterThanOrEqual(4);
  });

  it('usa Elo padrão acima de 800 após completar as 10 partidas', () => {
    const std = calculateRatingChange({
      currentElo: 1200,
      opponentElo: 1200,
      gamesPlayed: 15,
      score: 1,
    });
    expect(std.mode).toBe('standard');
    expect(std.note).toBe('');
    expect(std.delta).toBe(12); // K=24 * (1 - 0.5)
  });
});
