import { describe, expect, it } from 'vitest';
import {
  calculateRatingChange,
  describeElo,
  getBasePointsPerMatch,
  INITIAL_ELO,
  LOSS_STREAK_DROP,
  MIN_ELO,
} from '../src/services/rating';

describe('Sistema de rating silencioso para iniciantes', () => {
  it('inicia sempre em 300 e reduz o ganho base gradualmente até 10 por partida', () => {
    expect(INITIAL_ELO).toBe(300);
    expect(getBasePointsPerMatch(0)).toBe(40);
    expect(getBasePointsPerMatch(4)).toBe(40);
    expect(getBasePointsPerMatch(5)).toBe(30);
    expect(getBasePointsPerMatch(10)).toBe(20);
    expect(getBasePointsPerMatch(20)).toBe(15);
    expect(getBasePointsPerMatch(30)).toBe(10);
    expect(getBasePointsPerMatch(100)).toBe(10);

    expect(describeElo(300)).toBe('Iniciante');
    expect(describeElo(1200)).toBe('Avançado');
  });

  it('novos jogadores ganham mais rating e o ganho cai até 10 com mais partidas', () => {
    const firstWin = calculateRatingChange({
      currentElo: 300,
      opponentElo: 300,
      gamesPlayed: 0,
      lossStreak: 0,
      score: 1,
    });
    expect(firstWin.delta).toBe(40);
    expect(firstWin.nextElo).toBe(340);
    expect(firstWin.nextLossStreak).toBe(0);

    const vetWin = calculateRatingChange({
      currentElo: 1200,
      opponentElo: 1200,
      gamesPlayed: 35,
      lossStreak: 0,
      score: 1,
    });
    expect(vetWin.delta).toBe(10);
    expect(vetWin.nextElo).toBe(1210);
  });

  it('reduz perda até -3 pontos em sequência de derrotas e zera ao vencer ou empatar', () => {
    const loss1 = calculateRatingChange({
      currentElo: 300,
      opponentElo: 300,
      gamesPlayed: 0,
      lossStreak: 0,
      score: 0,
    });
    expect(loss1.nextLossStreak).toBe(1);
    expect(loss1.delta).toBe(-20);

    const loss2 = calculateRatingChange({
      currentElo: 280,
      opponentElo: 300,
      gamesPlayed: 1,
      lossStreak: loss1.nextLossStreak,
      score: 0,
    });
    expect(loss2.nextLossStreak).toBe(2);

    const loss3 = calculateRatingChange({
      currentElo: 260,
      opponentElo: 300,
      gamesPlayed: 2,
      lossStreak: loss2.nextLossStreak,
      score: 0,
    });
    expect(loss3.nextLossStreak).toBe(3);
    expect(loss3.delta).toBeGreaterThanOrEqual(-6);

    const loss4 = calculateRatingChange({
      currentElo: 254,
      opponentElo: 300,
      gamesPlayed: 3,
      lossStreak: loss3.nextLossStreak,
      score: 0,
    });
    expect(loss4.delta).toBe(-LOSS_STREAK_DROP);
    expect(loss4.nextElo).toBe(251);
    expect(loss4.nextLossStreak).toBe(4);

    // Win resets streak back to 0
    const recovery = calculateRatingChange({
      currentElo: 251,
      opponentElo: 300,
      gamesPlayed: 4,
      lossStreak: loss4.nextLossStreak,
      score: 1,
    });
    expect(recovery.nextLossStreak).toBe(0);
    expect(recovery.delta).toBeGreaterThan(20);

    // Floor at MIN_ELO
    const floored = calculateRatingChange({
      currentElo: 101,
      opponentElo: 100,
      gamesPlayed: 20,
      lossStreak: 5,
      score: 0,
    });
    expect(floored.nextElo).toBe(MIN_ELO);
  });
});
