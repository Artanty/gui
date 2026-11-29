import { Album, Artist, ChartPoint, ChatMessage, Genre, Release, Stem, Track } from '../models';

/** Tracks are ordered by id: T01..T12. */
export const MOCK_TRACKS: Track[] = [
  {
    id: 'T01',
    title: 'Cosmic Harmony',
    artist: 'Astral Projections',
    album: 'Astral Plane',
    duration: 331,
    bpm: 118,
    key: 'Cm',
    genre: 'Electronic',
    lyrics: [
      'Drifting through the violet sky',
      'Constellations pass us by',
      'Every pulse a beating star',
      'Cosmic harmony, near and far',
      'We are light in slow motion',
      'Waves upon an endless ocean',
      'Hold the frequency, feel the sound',
      'Gravity is losing ground',
      'Cosmic harmony — resonate',
      'Every heart will synchronize',
      'Cosmic harmony — elevate',
      'Guitar of the northern lights',
    ],
  },
  { id: 'T02', title: 'Midnight Dreams', artist: 'Luna Waves', album: 'Lunar', duration: 255, bpm: 96, key: 'Am', genre: 'Ambient' },
  { id: 'T03', title: 'Electric Soul', artist: 'Neon Vibes', album: 'Neon City', duration: 222, bpm: 124, key: 'Em', genre: 'Synthwave' },
  { id: 'T04', title: 'Urban Echoes', artist: 'City Soundscapes', album: 'Metropolis', duration: 378, bpm: 102, key: 'Dm', genre: 'Lo-fi' },
  { id: 'T05', title: 'Midnight Groove', artist: 'The Sound Collective', album: 'Night Sessions', duration: 196, bpm: 120, key: 'Am', genre: 'Funk' },
  { id: 'T06', title: 'Voice Harmony', artist: 'Ivory Voices', album: 'Choral', duration: 240, bpm: 88, key: 'F', genre: 'Choral' },
  { id: 'T07', title: 'Neon Skyline', artist: 'Neon Vibes', album: 'Neon City', duration: 250, bpm: 128, key: 'Gm', genre: 'Synthwave' },
  { id: 'T08', title: 'Deep Focus', artist: 'Luna Waves', album: 'Lunar', duration: 300, bpm: 72, key: 'D', genre: 'Ambient' },
  { id: 'T09', title: 'Starlight Drive', artist: 'Astral Projections', album: 'Astral Plane', duration: 280, bpm: 112, key: 'Bm', genre: 'Electronic' },
  { id: 'T10', title: 'Concrete Jungle', artist: 'City Soundscapes', album: 'Metropolis', duration: 260, bpm: 94, key: 'G', genre: 'Lo-fi' },
  { id: 'T11', title: 'Velvet Bass', artist: 'The Sound Collective', album: 'Night Sessions', duration: 210, bpm: 116, key: 'A', genre: 'Funk' },
  { id: 'T12', title: 'Solar Flare', artist: 'Neon Vibes', album: 'Neon City', duration: 198, bpm: 132, key: 'C', genre: 'Synthwave' },
];

export const MOCK_ALBUMS: Album[] = [
  { id: 'AL1', title: 'Astral Plane', artist: 'Astral Projections', year: 2025, trackIds: ['T01', 'T09'] },
  { id: 'AL2', title: 'Lunar', artist: 'Luna Waves', year: 2024, trackIds: ['T02', 'T08'] },
  { id: 'AL3', title: 'Neon City', artist: 'Neon Vibes', year: 2026, trackIds: ['T03', 'T07', 'T12'] },
  { id: 'AL4', title: 'Metropolis', artist: 'City Soundscapes', year: 2025, trackIds: ['T04', 'T10'] },
  { id: 'AL5', title: 'Night Sessions', artist: 'The Sound Collective', year: 2026, trackIds: ['T05', 'T11'] },
  { id: 'AL6', title: 'Choral', artist: 'Ivory Voices', year: 2023, trackIds: ['T06'] },
];

export const MOCK_ARTISTS: Artist[] = [
  {
    id: 'AR1',
    name: 'Astral Projections',
    bio: 'Ambient-electronic duo weaving nebular pads and arpeggiated starlight into slow-motion dance music.',
    monthlyListeners: 2841509,
    genres: ['Electronic', 'Ambient'],
  },
  {
    id: 'AR2',
    name: 'Neon Vibes',
    bio: 'Synthwave trio from the underground, chasing chrome sunsets at 124 BPM.',
    monthlyListeners: 1920344,
    genres: ['Synthwave', 'Retrowave'],
  },
  {
    id: 'AR3',
    name: 'The Sound Collective',
    bio: 'An eight-piece funk collective recorded live in one take, midnight after midnight.',
    monthlyListeners: 988120,
    genres: ['Funk', 'Soul'],
  },
];

export const MOCK_RELEASES: Release[] = [
  { id: 'R1', date: '2026-12-04', artist: 'Neon Vibes', title: 'Chrome Sunset', type: 'Single' },
  { id: 'R2', date: '2026-12-18', artist: 'Luna Waves', title: 'Tides', type: 'EP' },
  { id: 'R3', date: '2027-01-16', artist: 'Astral Projections', title: 'Astral Plane II', type: 'Album' },
  { id: 'R4', date: '2027-02-06', artist: 'The Sound Collective', title: 'Live at the Orb', type: 'Album' },
  { id: 'R5', date: '2027-02-27', artist: 'City Soundscapes', title: 'Rain on Concrete', type: 'Single' },
  { id: 'R6', date: '2027-03-13', artist: 'Ivory Voices', title: 'Requiem for a City', type: 'Album' },
];

export const MOCK_STEMS: Stem[] = [
  { id: 'S1', label: 'Drums', gain: 1, muted: false },
  { id: 'S2', label: 'Bass', gain: 0.9, muted: false },
  { id: 'S3', label: 'Vocals', gain: 0.8, muted: false },
  { id: 'S4', label: 'Synths', gain: 0.7, muted: false },
];

export const MOCK_CHAT: ChatMessage[] = [
  {
    id: 'M1',
    author: 'You',
    text: 'Add "Cosmic Harmony" to the Friday Drive playlist and tag it as synthwave.',
    time: '10:24',
    own: true,
  },
  {
    id: 'M2',
    author: 'MusicUI Assistant',
    text: 'Done — added Cosmic Harmony to Friday Drive (14 tracks now) and applied the "synthwave" tag. Want me to also bump its position to the top?',
    time: '10:24',
    own: false,
    kind: 'crud',
  },
  {
    id: 'M3',
    author: 'You',
    text: 'Yes please, and archive the old demo mix.',
    time: '10:25',
    own: true,
  },
  {
    id: 'M4',
    author: 'MusicUI Assistant',
    text: 'Moved Cosmic Harmony to position #1 and archived "Demo Mix v3". 2 changes applied.',
    time: '10:25',
    own: false,
    kind: 'crud',
  },
];

/** Shared monthly-streams points for the performance chart. */
export const MOCK_PERFORMANCE: ChartPoint[] = [
  { label: 'Jan', value: 420 },
  { label: 'Feb', value: 480 },
  { label: 'Mar', value: 610 },
  { label: 'Apr', value: 590 },
  { label: 'May', value: 720 },
  { label: 'Jun', value: 860 },
  { label: 'Jul', value: 940 },
  { label: 'Aug', value: 880 },
  { label: 'Sep', value: 1010 },
  { label: 'Oct', value: 1180 },
  { label: 'Nov', value: 1260 },
  { label: 'Dec', value: 1420 },
];

export const MOCK_GENRES: Genre[] = [
  { id: 'G1', name: 'Electronic', color: 'oklch(0.55 0.24 285)' },
  { id: 'G2', name: 'Synthwave', color: 'oklch(0.6 0.24 330)' },
  { id: 'G3', name: 'Lo-fi', color: 'oklch(0.55 0.15 60)' },
  { id: 'G4', name: 'Ambient', color: 'oklch(0.6 0.16 200)' },
  { id: 'G5', name: 'Funk', color: 'oklch(0.62 0.22 45)' },
  { id: 'G6', name: 'Choral', color: 'oklch(0.58 0.14 155)' },
];

/** Searchable lyric fragments for SongLyricsSearch. */
export const MOCK_LYRICS_INDEX = [
  { trackId: 'T01', title: 'Cosmic Harmony', artist: 'Astral Projections', line: 'Cosmic harmony, near and far' },
  { trackId: 'T01', title: 'Cosmic Harmony', artist: 'Astral Projections', line: 'Gravity is losing ground' },
  { trackId: 'T01', title: 'Cosmic Harmony', artist: 'Astral Projections', line: 'Waves upon an endless ocean' },
  { trackId: 'T02', title: 'Midnight Dreams', artist: 'Luna Waves', line: 'Moonlight on the dashboard' },
  { trackId: 'T03', title: 'Electric Soul', artist: 'Neon Vibes', line: 'Current running through my soul' },
  { trackId: 'T04', title: 'Urban Echoes', artist: 'City Soundscapes', line: 'Streetlamps humming low' },
  { trackId: 'T05', title: 'Midnight Groove', artist: 'The Sound Collective', line: 'Bassline walking after dark' },
];
