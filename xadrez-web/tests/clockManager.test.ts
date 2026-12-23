import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClockManager, formatClockMs } from '../src/chess/clockManager';

describe('ClockManager', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('suporta modo sem limite sem descontar tempo', () => {
    const onTick = vi.fn();
    const onTimeout = vi.fn();
    const clock = new ClockManager({ onTick, onTimeout });
    clock.configure(0, 0, false);
    clock.startFor('w');
    vi.advanceTimersByTime(10000);
    expect(clock.getState().enabled).toBe(false);
    expect(clock.getState().running).toBe(false);
    expect(onTimeout).not.toHaveBeenCalled();
    clock.destroy();
  });

  it('alterna turnos corretamente e aplica incremento ao mover', () => {
    const onTimeout = vi.fn();
    const clock = new ClockManager({ onTick: vi.fn(), onTimeout });
    clock.configure(60_000, 2_000, true);
    clock.startFor('w');

    vi.advanceTimersByTime(5_000);
    clock.switchTurn('w', 'b', true);

    const afterWhite = clock.getState();
    // Brancas gastaram ~5s e ganharam 2s de incremento => ~57s
    expect(afterWhite.w).toBeGreaterThanOrEqual(56_500);
    expect(afterWhite.w).toBeLessThanOrEqual(57_500);
    expect(afterWhite.activeColor).toBe('b');

    vi.advanceTimersByTime(3_000);
    const afterBlack = clock.getState();
    expect(afterBlack.b).toBeGreaterThanOrEqual(56_500);
    expect(afterBlack.b).toBeLessThanOrEqual(57_500);
    clock.destroy();
  });

  it('não desconta tempo enquanto estiver pausado e retoma corretamente', () => {
    const onTimeout = vi.fn();
    const clock = new ClockManager({ onTick: vi.fn(), onTimeout });
    clock.configure(30_000, 0, true);
    clock.startFor('w');

    vi.advanceTimersByTime(2_000);
    clock.pause();
    const pausedMs = clock.getState().w;
    expect(clock.getState().paused).toBe(true);

    vi.advanceTimersByTime(15_000);
    expect(clock.getState().w).toBe(pausedMs);

    clock.resume();
    vi.advanceTimersByTime(2_000);
    expect(clock.getState().w).toBeLessThan(pausedMs - 1_500);
    clock.destroy();
  });

  it('dispara derrota por tempo ao zerar o relógio do jogador ativo', () => {
    const onTimeout = vi.fn();
    const clock = new ClockManager({ onTick: vi.fn(), onTimeout });
    clock.configure(3_000, 0, true);
    clock.startFor('b');

    vi.advanceTimersByTime(3_200);
    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(onTimeout.mock.calls[0]?.[0]).toBe('b');
    expect(clock.getState().b).toBe(0);
    expect(clock.getState().running).toBe(false);
    clock.destroy();
  });

  it('formata o relógio em MM:SS com arredondamento para cima', () => {
    expect(formatClockMs(60_000)).toBe('01:00');
    expect(formatClockMs(1_200)).toBe('00:02');
    expect(formatClockMs(0)).toBe('00:00');
  });
});
