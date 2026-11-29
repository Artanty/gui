/** Shared domain models for the MusicUI component library. */

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  /** Duration in seconds. */
  duration: number;
  bpm?: number;
  /** Musical key, e.g. "Am", "C#". */
  key?: string;
  genre?: string;
  /** Line-by-line lyrics for the synced lyrics view. */
  lyrics?: string[];
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  trackIds: string[];
}

export interface Artist {
  id: string;
  name: string;
  bio: string;
  monthlyListeners: number;
  genres: string[];
}

export interface Release {
  id: string;
  /** ISO date, e.g. 2027-01-16. */
  date: string;
  artist: string;
  title: string;
  type: 'Album' | 'Single' | 'EP';
}

export interface Stem {
  id: string;
  label: string;
  /** Gain 0..1 (1 = 100%). */
  gain: number;
  muted: boolean;
}

export interface ChatMessage {
  id: string;
  author: string;
  text: string;
  time: string;
  own: boolean;
  kind?: 'text' | 'crud';
}

export interface PerformanceSeries {
  label: string;
  /** Values aligned with the shared x-axis labels. */
  values: number[];
}

export interface ChartPoint {
  label: string;
  value: number;
}

export interface Genre {
  id: string;
  name: string;
  /** Tailwind-ready css color for the tile background. */
  color: string;
}

export type RepeatMode = 'off' | 'all' | 'one';
