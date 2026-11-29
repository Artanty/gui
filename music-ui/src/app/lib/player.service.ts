import { Injectable, computed, inject, signal } from '@angular/core';
import { MOCK_TRACKS } from './data/mock-data';
import { RepeatMode, Track } from './models';

/**
 * Simulated playback engine shared by the player components. Progress is
 * driven by a 250ms interval (no real audio files are bundled), so every
 * player component in the showcase stays in sync through the same signals.
 */
@Injectable({ providedIn: 'root' })
export class PlayerService {
  readonly library = signal<Track[]>(MOCK_TRACKS);
  readonly current = signal<Track | null>(null);
  readonly isPlaying = signal(false);
  /** Playback position in seconds. */
  readonly position = signal(0);
  readonly volume = signal(0.8);
  readonly muted = signal(false);
  readonly shuffle = signal(false);
  readonly repeat = signal<RepeatMode>('off');

  /** Seconds left in the current track (used by player countdowns). */
  readonly remaining = computed(() =>
    this.current() ? Math.max(0, Math.round(this.current()!.duration - this.position())) : 0,
  );

  private queue: Track[] = [];
  private interval: ReturnType<typeof setInterval> | null = null;

  play(track?: Track): void {
    if (track) {
      if (track.id !== this.current()?.id) {
        this.current.set(track);
        this.position.set(0);
      }
      this.queue = this.library();
    } else if (!this.current()) {
      const first = this.library()[0];
      if (!first) return;
      this.current.set(first);
      this.queue = this.library();
    }
    this.isPlaying.set(true);
    this.startTicker();
  }

  pause(): void {
    this.isPlaying.set(false);
    this.stopTicker();
  }

  toggle(): void {
    if (this.isPlaying()) this.pause();
    else this.play();
  }

  togglePlay(track: Track): void {
    if (this.current()?.id === track.id) this.toggle();
    else this.play(track);
  }

  seek(seconds: number): void {
    const duration = this.current()?.duration ?? 0;
    this.position.set(Math.min(Math.max(0, seconds), duration));
  }

  setVolume(v: number): void {
    this.volume.set(Math.min(1, Math.max(0, v)));
    if (v > 0) this.muted.set(false);
  }

  toggleMute(): void {
    this.muted.update((m) => !m);
  }

  next(): void {
    this.step(1);
  }

  previous(): void {
    // Restart near the beginning instead of skipping backwards.
    if (this.position() > 3) {
      this.seek(0);
      return;
    }
    this.step(-1);
  }

  setShuffle(on: boolean): void {
    this.shuffle.set(on);
  }

  cycleRepeat(): void {
    this.repeat.update((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'));
  }

  /** Progress 0..1 for sliders. */
  progress(): number {
    const t = this.current();
    return t ? Math.min(1, this.position() / t.duration) : 0;
  }

  private step(direction: 1 | -1): void {
    const list = this.queue.length ? this.queue : this.library();
    const currentId = this.current()?.id;
    let index = list.findIndex((t) => t.id === currentId);
    if (index === -1) index = 0;
    if (this.shuffle() && list.length > 1) {
      let candidate = index;
      while (candidate === index) candidate = Math.floor(Math.random() * list.length);
      index = candidate;
    } else {
      index += direction;
      if (index >= list.length) {
        if (this.repeat() === 'off') {
          this.pause();
          this.position.set(0);
          return;
        }
        index = 0;
      }
      if (index < 0) index = list.length - 1;
    }
    const track = list[index];
    this.current.set(track);
    this.position.set(0);
    if (this.isPlaying() || direction === 1) {
      this.isPlaying.set(true);
      this.startTicker();
    }
  }

  private startTicker(): void {
    if (this.interval) return;
    this.interval = setInterval(() => {
      const t = this.current();
      if (!t || !this.isPlaying()) return;
      const nextPosition = this.position() + 0.25;
      if (nextPosition >= t.duration) {
        if (this.repeat() === 'one') {
          this.position.set(0);
        } else {
          this.position.set(t.duration);
          this.next();
        }
      } else {
        this.position.set(nextPosition);
      }
    }, 250);
  }

  private stopTicker(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  /** Root service lives for the app lifetime; keep a clean shutdown hook anyway. */
  ngOnDestroy(): void {
    this.stopTicker();
  }
}
