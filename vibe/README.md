# vibe

Clean-room Angular 22 web rebuild of the **Vibe** music-app UI
(github.com/rit3zh/Vibe — React Native + Expo, no license). Layout and
visual concepts are re-implemented from observation; no upstream code,
fonts (Spotify Circular) or images are copied — covers are deterministic
CSS gradients, type uses the system font stack.

## Stack

Angular 22 standalone + signals (zoneless), Tailwind v4, port **4213**.
Same scaffold as the other `gui` workspaces.

## Run

```bash
cd vibe
npm install
npm start        # http://localhost:4213
npm run build
```

## What's inside

A mobile-first shell rendered inside a phone frame on desktop
(max-width 430px), full-bleed on small screens:

- **Screens** (`src/app/screens/`): Home (trending hero, two carousels,
  paged "Hot Hits"), Search (browse vs focused states, genre grid),
  Library (iOS-style rows + Recently Added), Album, Artist, Playlist
  (all with collapsible/hero headers), Shorts (vertical snap feed with
  synced fake playback), Settings (profile, preferences, notifications,
  destructive logout).
- **Components**: `VbBottomNav` (blur), `VbMiniPlayer` (floating bar with
  marquee titles), `VbPlayerSheet` (full-screen now playing with cover
  carousel), `VbTrackRow`, `VbSectionHeader`, `VbPlaylistCard`,
  `VbRowCard`, `VbGenreTile`, `VbDetailHeader`, `VbCover`, `VbIcon`.
- **Playback**: `PlayerService` — simulated ticker (250ms), queue,
  shuffle/repeat, sheet state. No real audio.

Routes use `withComponentInputBinding()`, so screens receive `:id` via
`input.required<string>()`.

## Data

All static mock data in `src/app/lib/data/mock-data.ts` (5 artists,
5 albums, 6 playlists, 14 tracks, 8 genres, 4 videos) — the original's
screens also render hardcoded constants.
