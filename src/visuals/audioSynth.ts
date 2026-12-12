import type { RarityTier } from '../data/types.ts';

class ChiptuneAudioSynth {
  muted = false;
  private ctx: AudioContext | null = null;

  private ensure(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    durSec: number,
    type: OscillatorType = 'square',
    gainPeak = 0.06,
    delaySec = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideToFreq), t0 + durSec);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + durSec + 0.02);
  }

  nav(): void {
    this.tone(540, 0.045, 'square', 0.035);
  }

  typeTap(): void {
    const jitter = (Math.random() - 0.5) * 90;
    this.tone(820 + jitter, 0.03, 'triangle', 0.045, 0, 320);
  }

  promptSlam(): void {
    this.tone(180, 0.07, 'sawtooth', 0.06, 0, 95);
    this.tone(520, 0.06, 'square', 0.045, 0.03, 780);
  }

  grillCrit(): void {
    this.tone(587.3, 0.06, 'square', 0.055, 0);
    this.tone(880, 0.07, 'square', 0.055, 0.05);
    this.tone(1174.6, 0.11, 'triangle', 0.065, 0.1);
  }

  compactZap(): void {
    this.tone(1240, 0.11, 'sine', 0.055, 0, 310);
    this.tone(660, 0.08, 'triangle', 0.05, 0.09, 1320);
  }

  subagentAssist(): void {
    this.tone(698.5, 0.045, 'triangle', 0.04, 0);
    this.tone(1046.5, 0.065, 'square', 0.04, 0.04);
  }

  pathologyWarn(): void {
    this.tone(310, 0.07, 'sawtooth', 0.05, 0, 210);
    this.tone(240, 0.09, 'sawtooth', 0.05, 0.07, 165);
  }

  publishPaper(tier: RarityTier): void {
    const notes =
      tier >= 3
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : tier === 2
        ? [440, 554.37, 659.25, 880]
        : tier === 1
        ? [392, 493.88, 587.33]
        : [349.23, 440];
    notes.forEach((n, idx) => {
      this.tone(n, 0.11, idx % 2 === 0 ? 'square' : 'triangle', 0.05, idx * 0.055);
    });
  }

  rareBuildup(tier: 3 | 4): void {
    const steps = tier === 4 ? 10 : 7;
    for (let i = 0; i < steps; i++) {
      this.tone(220 + i * 68, 0.07, 'sawtooth', 0.038, i * 0.065);
    }
  }

  rareShatter(tier: 3 | 4): void {
    const chord =
      tier === 4
        ? [523.25, 659.25, 783.99, 1046.5, 1567.98]
        : [440, 554.37, 659.25, 880];
    chord.forEach((f, i) => {
      this.tone(f, 0.26, i % 2 === 0 ? 'square' : 'triangle', 0.06, i * 0.045);
    });
  }

  levelUp(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, 0.14, 'square', 0.055, i * 0.075);
    });
  }
}

export const sfx = new ChiptuneAudioSynth();
