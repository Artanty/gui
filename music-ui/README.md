# music-ui

Clean-room Angular 22 port of the **MusicUI** component library for music
applications (reference: https://ui.musiclabelos.com, React/Tailwind/Radix).
The original repo ships no license, so this is an independent implementation
of the documented behavior and visual concepts — no upstream code copied.

## Stack

Angular 22 standalone + signals (zoneless), Tailwind v4, TypeScript.
Same scaffold as `../web-new` (shadcn-style workspace) but music-focused.

## Run

```bash
cd music-ui
npm install
npm start        # http://localhost:4211
npm run build
```

## Library

`src/app/lib/` — import from `lib/music-ui.ts`:

- **Playback**: `MuiAudioPlayer`, `MuiMiniPlayer`, `MuiSongCardPlayer`,
  `MuiVolumeControl`, `MuiStemPlayer`
- **Visualization**: `MuiVisualizer` (bar/circle/wave, optional Web Audio
  `AnalyserNode` input), `MuiWaveform` (click-to-seek), `MuiEqualizer`
  (10-band + presets), `MuiTheoryVisualizer` (circle of fifths)
- **Collections**: `MuiPlaylist`, `MuiAlbumGrid`, `MuiMediaCard`,
  `MuiReleaseCalendar`
- **Analytics**: `MuiPerformanceChart` (SVG area/bar)
- **Search**: `MuiSongSearch`, `MuiSongLyricsSearch`
- **Details**: `MuiSongDetails`, `MuiArtistDetails`, `MuiAlbumDetails`,
  `MuiSongLyrics` (time-synced), `MuiCrudUiShowcase`
- **Chat & Collaboration**: `MuiChatInterface`, `MuiChatBubble`,
  `MuiCrudConfirmation`, `MuiPresenceBadge`
- **Creative Tools**: `MuiPixelGenerator`, `MuiMashupCreator`

Design notes:

- Playback components are **controlled**: state in (`track`, `isPlaying`,
  `position`), intents out (`playPause`, `seek`, …). `PlayerService`
  (simulated playback engine) wires the showcase; swap in a real engine.
- Album art is generated (deterministic gradients + initials) so the library
  has zero binary assets; real image URLs can replace `MuiCoverArt` later.
- Theming = CSS custom properties (`--primary`, `--background`, …) with a
  light/dark toggle persisted to localStorage, mirroring `web-new`.

## Ports

| Workspace | Port |
|-----------|------|
| web       | 4209 |
| web-new   | 4210 |
| music-ui  | 4211 |
| audio-ui  | 4212 |
| vibe      | 4213 |
