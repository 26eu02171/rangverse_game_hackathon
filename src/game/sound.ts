// Original procedural Web Audio API sound effects (offline, zero external files).
class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.85;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setVolume(vol: number): void {
    if (!Number.isFinite(vol)) return;
    this.volume = Math.min(1, Math.max(0, vol));
  }

  public getVolume(): number {
    return this.volume;
  }

  public unlock(): void {
    this.getContext();
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || this.volume <= 0.001 || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const scaledVolume = Math.max(0.0001, volume * this.volume);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledVolume, now + Math.min(0.02, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.playTone(540, 0.06, 'triangle', 0.055, 0, 660);
  }

  public throwBalloon(): void {
    this.playTone(300, 0.14, 'sine', 0.065, 0, 560);
  }

  public splash(): void {
    this.playTone(420, 0.08, 'triangle', 0.075, 0, 180);
    this.playTone(680, 0.11, 'sine', 0.05, 0.02, 260);
  }

  public goldenSplash(): void {
    this.playTone(523.25, 0.1, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.08, 0.055);
    this.playTone(783.99, 0.14, 'sine', 0.085, 0.11);
    this.playTone(1046.5, 0.2, 'sine', 0.07, 0.16);
  }

  public potBreak(): void {
    this.playTone(260, 0.09, 'sawtooth', 0.065, 0, 110);
    this.playTone(590, 0.14, 'triangle', 0.07, 0.02, 880);
    this.playTone(784, 0.18, 'sine', 0.065, 0.07);
  }

  public decoyBuzz(): void {
    this.playTone(185, 0.18, 'sawtooth', 0.055, 0, 120);
    this.playTone(150, 0.2, 'triangle', 0.05, 0.04, 100);
  }

  public freezeStop(): void {
    this.playTone(620, 0.16, 'triangle', 0.075, 0, 290);
  }

  public danceTap(pitchStep = 0): void {
    const scale = [392, 440, 523.25, 587.33, 659.25, 783.99];
    const freq = scale[pitchStep % scale.length];
    this.playTone(freq, 0.11, 'triangle', 0.07);
  }

  public foundItem(): void {
    this.playTone(523.25, 0.11, 'sine', 0.075, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.075, 0.06);
    this.playTone(783.99, 0.2, 'sine', 0.08, 0.12);
  }

  public correct(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.15, 'sine', 0.085, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.08, 0.16);
  }

  public wrong(): void {
    this.playTone(260, 0.15, 'triangle', 0.06, 0, 210);
    this.playTone(210, 0.2, 'triangle', 0.055, 0.11, 165);
  }

  public milestoneWave(): void {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      this.playTone(n, 0.3, i === notes.length - 1 ? 'triangle' : 'sine', 0.08, i * 0.08);
    });
  }

  public rainbowFinale(): void {
    const fanfare = [392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5, 1318.5];
    const delays = [0, 0.09, 0.18, 0.27, 0.42, 0.52, 0.64, 0.78];
    fanfare.forEach((freq, i) => {
      this.playTone(
        freq,
        i >= fanfare.length - 2 ? 0.6 : 0.24,
        i % 2 === 0 ? 'triangle' : 'sine',
        0.085,
        delays[i]
      );
    });
  }
}

export const sound = new SoundManager();
