/**
 * Lightweight Web Audio synthesizer for chess sounds (zero external assets).
 */

export type SoundEffect =
  | 'move'
  | 'capture'
  | 'castle'
  | 'check'
  | 'promote'
  | 'gameover'
  | 'illegal';

interface ToneOptions {
  freq: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
  slideTo?: number;
  delay?: number;
}

class SoundService {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public unlock(): void {
    if (!this.enabled) return;
    this.ensureContext();
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // browsers may block audio before user gesture
      });
    }
    return this.ctx;
  }

  private tone(opts: ToneOptions): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type ?? 'triangle';
    osc.frequency.setValueAtTime(opts.freq, t0);
    if (opts.slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slideTo), t0 + opts.duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(opts.volume ?? 0.06, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + opts.duration + 0.02);
  }

  public play(effect: SoundEffect): void {
    if (!this.enabled) return;
    switch (effect) {
      case 'move':
        this.tone({ freq: 240, slideTo: 150, duration: 0.07, type: 'triangle', volume: 0.07 });
        break;
      case 'capture':
        this.tone({ freq: 180, slideTo: 80, duration: 0.1, type: 'square', volume: 0.035 });
        this.tone({ freq: 120, slideTo: 60, duration: 0.12, type: 'triangle', volume: 0.06, delay: 0.01 });
        break;
      case 'castle':
        this.tone({ freq: 260, slideTo: 180, duration: 0.07, type: 'triangle', volume: 0.06 });
        this.tone({ freq: 210, slideTo: 145, duration: 0.08, type: 'triangle', volume: 0.055, delay: 0.075 });
        break;
      case 'check':
        this.tone({ freq: 520, duration: 0.07, type: 'sawtooth', volume: 0.032 });
        this.tone({ freq: 740, duration: 0.1, type: 'sawtooth', volume: 0.028, delay: 0.06 });
        break;
      case 'promote':
        this.tone({ freq: 330, duration: 0.07, type: 'sine', volume: 0.06 });
        this.tone({ freq: 440, duration: 0.07, type: 'sine', volume: 0.06, delay: 0.06 });
        this.tone({ freq: 660, duration: 0.13, type: 'sine', volume: 0.06, delay: 0.12 });
        break;
      case 'gameover':
        this.tone({ freq: 440, duration: 0.12, type: 'triangle', volume: 0.06 });
        this.tone({ freq: 349, duration: 0.12, type: 'triangle', volume: 0.06, delay: 0.1 });
        this.tone({ freq: 262, duration: 0.22, type: 'triangle', volume: 0.06, delay: 0.2 });
        break;
      case 'illegal':
        this.tone({ freq: 130, duration: 0.08, type: 'square', volume: 0.025 });
        break;
    }
  }
}

export const soundService = new SoundService();
