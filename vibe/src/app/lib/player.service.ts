import { Injectable, computed, signal } from '@angular/core';
import { TRACKS } from './data/mock-data';
import { Track } from './models';

/**
 * Simulated playback engine (no real audio): a 250ms position ticker plus
 * queue/shuffle/repeat state, shared by the mini player, the full-screen
 * sheet and the shorts feed.
 */
@Injectable({ providedIn: 'root' })
export class PlayerService {
  readonly current = signal<Track | null>(null);
  readonly isPlaying = signal(false);
  readonly position = signal(0);
  readonly queue = signal<Track[]>(TRACKS.slice(0, 8));
  readonly shuffle = signal(false);
  readonly repeat = signal(false);
  /** Full-screen now-playing sheet visibility. */
  readonly sheetOpen = signal(false);

  readonly progress = computed(() => {
    const t = this.current();
    return t ? Math.min(1, this.position() / t.duration) : 0;
  });

  private interval: ReturnType<typeof setInterval> | null = null;

  play(track: Track, list?: Track[]): void {
    if (list?.length) this.queue.set(list);
    if (track.id !== this.current()?.id) {
      this.current.set(track);
      this.position.set(0);
    }
    this.isPlaying.set(true);
    this.startTicker();
  }

  toggle(): void {
    if (this.isPlaying()) {
      this.isPlaying.set(false);
      this.stopTicker();
    } else {
      if (!this.current()) this.current.set(this.queue()[0] ?? null);
      this.isPlaying.set(true);
      this.startTicker();
    }
  }

  togglePlay(track: Track, list?: Track[]): void {
    if (this.current()?.id === track.id) this.toggle();
    else this.play(track, list);
  }

  seek(seconds: number): void {
    const t = this.current();
    if (!t) return;
    this.position.set(Math.min(t.duration, Math.max(0, seconds)));
  }

  seekFraction(fraction: number): void {
    const t = this.current();
    if (t) this.seek(fraction * t.duration);
  }

  next(): void {
    this.step(1);
  }

  previous(): void {
    if (this.position() > 3) {
      this.seek(0);
      return;
    }
    this.step(-1);
  }

  openSheet(): void {
    this.sheetOpen.set(true);
  }

  closeSheet(): void {
    this.sheetOpen.set(false);
  }

  private step(direction: 1 | -1): void {
    const list = this.queue();
    if (!list.length) return;
    const index = list.findIndex((t) => t.id === this.current()?.id);
    let nextIndex = (index === -1 ? 0 : index) + direction;
    if (this.shuffle() && list.length > 1) {
      while (nextIndex === index) nextIndex = Math.floor(Math.random() * list.length);
    }
    nextIndex = (nextIndex + list.length) % list.length;
    this.current.set(list[nextIndex]);
    this.position.set(0);
    this.isPlaying.set(true);
    this.startTicker();
  }

  private startTicker(): void {
    if (this.interval) return;
    this.interval = setInterval(() => {
      const t = this.current();
      if (!t || !this.isPlaying()) return;
      const next = this.position() + 0.25;
      if (next >= t.duration) {
        if (this.repeat()) this.position.set(0);
        else this.next();
      } else {
        this.position.set(next);
      }
    }, 250);
  }

  private stopTicker(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}
