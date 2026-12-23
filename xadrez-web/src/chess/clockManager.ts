import type { ClockSnapshot, Color } from './types';

export interface ClockCallbacks {
  onTick: (snapshot: ClockSnapshot) => void;
  onTimeout: (loserColor: Color, snapshot: ClockSnapshot) => void;
}

export function formatClockMs(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSeconds = Math.ceil(clamped / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Independent chess clock manager using high-precision monotonic timestamps.
 * Never counts when disabled, stopped, paused, or after timeout.
 */
export class ClockManager {
  private clocks: Record<Color, number> = { w: 0, b: 0 };
  private incrementMs = 0;
  private enabled = false;
  private running = false;
  private paused = false;
  private activeColor: Color | null = null;
  private lastTickAt: number | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly callbacks: ClockCallbacks) {}

  public configure(initialMs: number, incrementMs: number, enabled: boolean): void {
    this.stop();
    const safeMs = Math.max(0, initialMs);
    this.clocks = { w: safeMs, b: safeMs };
    this.incrementMs = Math.max(0, incrementMs);
    this.enabled = enabled && safeMs > 0;
    this.paused = false;
    this.activeColor = null;
    this.callbacks.onTick(this.getState());
  }

  public getState(): ClockSnapshot {
    return {
      w: this.clocks.w,
      b: this.clocks.b,
      enabled: this.enabled,
      running: this.running,
      paused: this.paused,
      activeColor: this.activeColor,
    };
  }

  public setClocks(w: number, b: number): void {
    this.clocks = { w: Math.max(0, w), b: Math.max(0, b) };
    this.callbacks.onTick(this.getState());
  }

  public startFor(color: Color): void {
    if (!this.enabled) return;
    this.activeColor = color;
    this.paused = false;
    this.running = true;
    this.lastTickAt = performance.now();
    this.ensureInterval();
    this.callbacks.onTick(this.getState());
  }

  public switchTurn(moverColor: Color, nextColor: Color, applyIncrement = true): void {
    if (!this.enabled) return;
    this.flushElapsed();
    if (this.clocks[moverColor] <= 0) {
      this.handleTimeout(moverColor);
      return;
    }
    if (applyIncrement && this.incrementMs > 0 && this.running) {
      this.clocks[moverColor] += this.incrementMs;
    }
    this.activeColor = nextColor;
    if (!this.paused) {
      this.running = true;
      this.lastTickAt = performance.now();
      this.ensureInterval();
    }
    this.callbacks.onTick(this.getState());
  }

  public pause(): void {
    if (!this.enabled || this.paused) return;
    this.flushElapsed();
    this.paused = true;
    this.running = false;
    this.lastTickAt = null;
    this.clearInterval();
    this.callbacks.onTick(this.getState());
  }

  public resume(): void {
    if (!this.enabled || !this.paused || !this.activeColor) return;
    if (this.clocks[this.activeColor] <= 0) {
      this.handleTimeout(this.activeColor);
      return;
    }
    this.paused = false;
    this.running = true;
    this.lastTickAt = performance.now();
    this.ensureInterval();
    this.callbacks.onTick(this.getState());
  }

  public stop(): void {
    this.running = false;
    this.paused = false;
    this.activeColor = null;
    this.lastTickAt = null;
    this.clearInterval();
  }

  public destroy(): void {
    this.stop();
  }

  /**
   * Exposed tick method so unit tests with fake timers and real intervals behave identically.
   */
  public tick(): void {
    if (!this.enabled || !this.running || this.paused || !this.activeColor) return;
    this.flushElapsed();
    const color = this.activeColor;
    if (this.clocks[color] <= 0) {
      this.handleTimeout(color);
      return;
    }
    this.callbacks.onTick(this.getState());
  }

  private flushElapsed(): void {
    if (!this.running || this.paused || !this.activeColor || this.lastTickAt === null) return;
    const now = performance.now();
    const elapsed = Math.max(0, now - this.lastTickAt);
    this.lastTickAt = now;
    this.clocks[this.activeColor] = Math.max(0, this.clocks[this.activeColor] - elapsed);
  }

  private handleTimeout(loserColor: Color): void {
    this.clocks[loserColor] = 0;
    this.running = false;
    this.paused = false;
    this.lastTickAt = null;
    this.clearInterval();
    const snap = this.getState();
    this.callbacks.onTick(snap);
    this.callbacks.onTimeout(loserColor, snap);
  }

  private ensureInterval(): void {
    if (this.intervalId !== null) return;
    this.intervalId = setInterval(() => this.tick(), 100);
  }

  private clearInterval(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
