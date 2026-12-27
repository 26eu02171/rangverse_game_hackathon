/**
 * Official RANGVERSE Background Music Manager.
 * Plays the user's exact uploaded audio recording continuously across the entire game
 * using a SINGLE shared HTMLAudioElement instance (never duplicated, never restarted on screen changes).
 */

export type MusicMood =
  | 'welcome'
  | 'festival'
  | 'water-balloon'
  | 'freeze-dance'
  | 'matki-phod'
  | 'treasure-hunt'
  | 'gulal-splash'
  | 'rangoli-creator'
  | 'festival-parade'
  | 'rainbow';

export const OFFICIAL_SONG_URL =
  '/assets/aistudio/WhatsApp_Audio_2026-12-27_at_5.26.39_PM_be3de80b.mpeg';

class BackgroundMusicEngine {
  private audio: HTMLAudioElement | null = null;
  private enabled = true;
  private volume = 0.75;
  private freezePaused = false;
  private unlocked = false;
  private fadeTimer: number | null = null;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio(OFFICIAL_SONG_URL);
      el.loop = true;
      el.preload = 'auto';
      el.setAttribute('playsinline', 'true');
      el.volume = this.targetVolume();
      el.muted = !this.enabled;
      // Keep track seamlessly looping without restarting on errors/stalls
      el.addEventListener('ended', () => {
        if (!el.loop) {
          el.currentTime = 0;
        }
        if (this.enabled && !this.freezePaused && this.unlocked) {
          el.play().catch(() => {});
        }
      });
      this.audio = el;
    }
    return this.audio;
  }

  private targetVolume(): number {
    if (!this.enabled || this.freezePaused || this.volume <= 0.001) {
      return 0;
    }
    return Math.min(1, Math.max(0, this.volume));
  }

  private clearFade(): void {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  /** Smoothly applies mute/volume without abrupt pops or restarting playback. */
  private applyVolume(immediate = false): void {
    const el = this.audio;
    if (!el) return;
    this.clearFade();

    const dest = this.targetVolume();
    el.muted = !this.enabled;

    if (immediate) {
      el.volume = dest;
      return;
    }

    const start = el.volume;
    const diff = dest - start;
    if (Math.abs(diff) < 0.015) {
      el.volume = dest;
      return;
    }

    const steps = 6;
    let step = 0;
    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const next = start + (diff * step) / steps;
      el.volume = Math.min(1, Math.max(0, next));
      if (step >= steps) {
        el.volume = dest;
        this.clearFade();
      }
    }, 25);
  }

  private tryPlay(): void {
    const el = this.ensureAudio();
    if (!el) return;
    if (!this.enabled || this.freezePaused) return;
    el.muted = false;
    el.volume = this.targetVolume();
    if (el.paused) {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Autoplay blocked until next user gesture — unlock() will retry seamlessly.
        });
      }
    }
  }

  /**
   * Called on user interaction (click, pointer, touch, keydown) to unlock browser autoplay.
   * Safe to call repeatedly: if the song is already playing, it does NOTHING so it never restarts.
   */
  public unlock(): void {
    this.unlocked = true;
    const el = this.ensureAudio();
    if (!el) return;
    if (this.enabled && !this.freezePaused && el.paused) {
      this.tryPlay();
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    const el = this.ensureAudio();
    if (!el) return;
    if (!enabled) {
      this.applyVolume(true);
      el.pause();
    } else {
      this.applyVolume(false);
      if (this.unlocked && !this.freezePaused && el.paused) {
        this.tryPlay();
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setVolume(vol: number): void {
    if (!Number.isFinite(vol)) return;
    this.volume = Math.min(1, Math.max(0, vol));
    this.applyVolume(true);
  }

  public getVolume(): number {
    return this.volume;
  }

  /**
   * Used by Level 2 (Rang Barse Freeze Dance) to pause on FREEZE and resume on DANCE
   * WITHOUT resetting currentTime, preserving continuous song position.
   */
  public setFreezePaused(paused: boolean): void {
    if (this.freezePaused === paused) return;
    this.freezePaused = paused;
    const el = this.ensureAudio();
    if (!el) return;
    if (paused) {
      el.pause();
    } else if (this.enabled && this.unlocked && el.paused) {
      this.tryPlay();
    }
  }

  /**
   * Intentionally preserves the exact same uploaded song continuously across all screens,
   * levels, storybook chapters, colour waves, and the grand celebration without restarting.
   */
  public setMood(_nextMood: MusicMood): void {
    // Only ensure playback keeps flowing when switching screens after unlock.
    if (this.unlocked && this.enabled && !this.freezePaused && this.audio && this.audio.paused) {
      this.tryPlay();
    }
  }

  public getAudioElement(): HTMLAudioElement | null {
    return this.audio;
  }
}

export const music = new BackgroundMusicEngine();
