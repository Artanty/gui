import { Album, Artist, Genre, Playlist, Track, VideoCard } from '../models';

export const ARTISTS: Artist[] = [
  {
    id: 'ar1',
    name: 'Astral Projections',
    bio: 'Ambient-electronic duo weaving nebular pads and arpeggiated starlight into slow-motion dance music. Formed in 2019 in a decommissioned observatory.',
    monthlyListeners: 2841509,
    cities: ['London', 'Berlin', 'Tokyo', 'São Paulo', 'Sydney'],
    relatedIds: ['ar2', 'ar3', 'ar4'],
  },
  {
    id: 'ar2',
    name: 'Luna Waves',
    bio: 'Slowcore trio from the northern coast. Their music has been described as "moonlight with a bassline".',
    monthlyListeners: 1102884,
    cities: ['Reykjavík', 'Oslo', 'Vancouver'],
    relatedIds: ['ar1', 'ar5'],
  },
  {
    id: 'ar3',
    name: 'Neon Vibes',
    bio: 'Synthwave trio chasing chrome sunsets at 124 BPM. One half retro, one half future, all neon.',
    monthlyListeners: 1920344,
    cities: ['Los Angeles', 'Miami', 'Manila'],
    relatedIds: ['ar1', 'ar4'],
  },
  {
    id: 'ar4',
    name: 'City Soundscapes',
    bio: 'Field recordings, tape hiss and late-night piano from the concrete jungle.',
    monthlyListeners: 866420,
    cities: ['New York', 'Chicago', 'Seoul'],
    relatedIds: ['ar1', 'ar3'],
  },
  {
    id: 'ar5',
    name: 'The Sound Collective',
    bio: 'An eight-piece funk ensemble recorded live in one take, midnight after midnight.',
    monthlyListeners: 988120,
    cities: ['New Orleans', 'Austin', 'London'],
    relatedIds: ['ar2', 'ar4'],
  },
];

export const TRACKS: Track[] = [
  { id: 't01', title: 'Cosmic Harmony', artist: 'Astral Projections', artistId: 'ar1', album: 'Astral Plane', albumId: 'al1', duration: 331, plays: '48,291,004' },
  { id: 't02', title: 'Starlight Drive', artist: 'Astral Projections', artistId: 'ar1', album: 'Astral Plane', albumId: 'al1', duration: 280, plays: '31,204,118' },
  { id: 't03', title: 'Gravity Well', artist: 'Astral Projections', artistId: 'ar1', album: 'Astral Plane', albumId: 'al1', duration: 245, plays: '19,552,671' },
  { id: 't04', title: 'Midnight Dreams', artist: 'Luna Waves', artistId: 'ar2', album: 'Lunar', albumId: 'al2', duration: 255, plays: '22,884,093' },
  { id: 't05', title: 'Deep Focus', artist: 'Luna Waves', artistId: 'ar2', album: 'Lunar', albumId: 'al2', duration: 300, plays: '18,301,552' },
  { id: 't06', title: 'Tidal Motion', artist: 'Luna Waves', artistId: 'ar2', album: 'Lunar', albumId: 'al2', duration: 275, plays: '9,884,211' },
  { id: 't07', title: 'Electric Soul', artist: 'Neon Vibes', artistId: 'ar3', album: 'Neon City', albumId: 'al3', duration: 222, plays: '55,102,874' },
  { id: 't08', title: 'Neon Skyline', artist: 'Neon Vibes', artistId: 'ar3', album: 'Neon City', albumId: 'al3', duration: 250, plays: '44,881,205' },
  { id: 't09', title: 'Solar Flare', artist: 'Neon Vibes', artistId: 'ar3', album: 'Neon City', albumId: 'al3', duration: 198, plays: '27,415,900' },
  { id: 't10', title: 'Urban Echoes', artist: 'City Soundscapes', artistId: 'ar4', album: 'Metropolis', albumId: 'al4', duration: 378, plays: '15,204,366' },
  { id: 't11', title: 'Concrete Jungle', artist: 'City Soundscapes', artistId: 'ar4', album: 'Metropolis', albumId: 'al4', duration: 260, plays: '11,552,041' },
  { id: 't12', title: 'Midnight Groove', artist: 'The Sound Collective', artistId: 'ar5', album: 'Night Sessions', albumId: 'al5', duration: 196, plays: '12,934,882' },
  { id: 't13', title: 'Velvet Bass', artist: 'The Sound Collective', artistId: 'ar5', album: 'Night Sessions', albumId: 'al5', duration: 210, plays: '8,112,456' },
  { id: 't14', title: 'Brass Thunder', artist: 'The Sound Collective', artistId: 'ar5', album: 'Night Sessions', albumId: 'al5', duration: 233, plays: '5,998,120' },
];

export const ALBUMS: Album[] = [
  {
    id: 'al1',
    title: 'Astral Plane',
    artist: 'Astral Projections',
    artistId: 'ar1',
    year: 2025,
    type: 'Album',
    trackIds: ['t01', 't02', 't03'],
    copyright: '© 2025 Nebula Recordings. All rights reserved.',
    description:
      'The debut full-length: nine tracks recorded to tape over one winter, somewhere above the cloud line.',
  },
  {
    id: 'al2',
    title: 'Lunar',
    artist: 'Luna Waves',
    artistId: 'ar2',
    year: 2024,
    type: 'Album',
    trackIds: ['t04', 't05', 't06'],
    copyright: '© 2024 Tide & Timber Records. All rights reserved.',
    description: 'Slow, heavy, tidal — recorded in a lighthouse with the windows open.',
  },
  {
    id: 'al3',
    title: 'Neon City',
    artist: 'Neon Vibes',
    artistId: 'ar3',
    year: 2026,
    type: 'Album',
    trackIds: ['t07', 't08', 't09'],
    copyright: '© 2026 Chrome Sunset Music. All rights reserved.',
    description: 'A concept album about a city that only exists between midnight and 4 AM.',
  },
  {
    id: 'al4',
    title: 'Metropolis',
    artist: 'City Soundscapes',
    artistId: 'ar4',
    year: 2025,
    type: 'Album',
    trackIds: ['t10', 't11'],
    copyright: '© 2025 Concrete Tapes. All rights reserved.',
    description: 'Field recordings from eleven cities, cut with late-night piano.',
  },
  {
    id: 'al5',
    title: 'Night Sessions',
    artist: 'The Sound Collective',
    artistId: 'ar5',
    year: 2026,
    type: 'Album',
    trackIds: ['t12', 't13', 't14'],
    copyright: '© 2026 Midnight Live Co. All rights reserved.',
    description: 'Three nights, one room, zero overdubs.',
  },
];

export const PLAYLISTS: Playlist[] = [
  {
    id: 'pl1',
    title: 'Deep Focus Flow',
    description: 'Instrumental currents for long sessions',
    owner: 'Vibe Editorial',
    followers: '184,203',
    trackIds: ['t05', 't04', 't10', 't02'],
  },
  {
    id: 'pl2',
    title: 'Chrome Sunsets',
    description: 'Synthwave after dark',
    owner: 'Neon Vibes',
    followers: '98,541',
    trackIds: ['t07', 't08', 't09', 't03'],
  },
  {
    id: 'pl3',
    title: 'Midnight Funk Society',
    description: 'Horn sections, walking bass, one-take grooves',
    owner: 'Vibe Editorial',
    followers: '77,312',
    trackIds: ['t12', 't13', 't14', 't11'],
  },
  {
    id: 'pl4',
    title: 'Orbital Ambient',
    description: 'Weightless music for heavy days',
    owner: 'Astral Projections',
    followers: '212,900',
    trackIds: ['t01', 't06', 't05', 't02'],
  },
  {
    id: 'pl5',
    title: 'Concrete Poetry',
    description: 'Lo-fi reflections from the sidewalk',
    owner: 'City Soundscapes',
    followers: '51,208',
    trackIds: ['t10', 't11', 't04', 't06'],
  },
  {
    id: 'pl6',
    title: 'Starlight Chill',
    description: 'Slow-motion dance music',
    owner: 'Vibe Editorial',
    followers: '140,556',
    trackIds: ['t02', 't01', 't04', 't08'],
  },
];

export const GENRES: Genre[] = [
  { id: 'g1', name: 'Electronic', color: '#1e3264' },
  { id: 'g2', name: 'Synthwave', color: '#8d67ab' },
  { id: 'g3', name: 'Lo-fi', color: '#e8115b' },
  { id: 'g4', name: 'Ambient', color: '#503750' },
  { id: 'g5', name: 'Funk', color: '#ba5d07' },
  { id: 'g6', name: 'Chill', color: '#477d95' },
  { id: 'g7', name: 'Live Sessions', color: '#537aa1' },
  { id: 'g8', name: 'Sleep', color: '#7358ff', textDark: true },
];

export const TRENDING_VIDEOS: VideoCard[] = [
  { id: 'v1', title: 'Cosmic Harmony (Live from the Observatory)', artist: 'Astral Projections', duration: '5:31', seed: 'Cosmic Harmony video' },
  { id: 'v2', title: 'Electric Soul — Neon City Sessions', artist: 'Neon Vibes', duration: '3:42', seed: 'Electric Soul video' },
  { id: 'v3', title: 'Midnight Dreams (4K Visualizer)', artist: 'Luna Waves', duration: '4:15', seed: 'Midnight Dreams video' },
  { id: 'v4', title: 'Urban Echoes: A Short Film', artist: 'City Soundscapes', duration: '6:18', seed: 'Urban Echoes video' },
];

export const RECENT_SEARCHES = ['Astral Projections', 'Deep Focus Flow', 'Neon Skyline', 'lo-fi piano'];

export function tracksOf(ids: string[]): Track[] {
  return ids
    .map((id) => TRACKS.find((t) => t.id === id))
    .filter((t): t is Track => Boolean(t));
}

export function albumOf(id: string | null): Album | undefined {
  return ALBUMS.find((a) => a.id === id);
}

export function artistOf(id: string | null): Artist | undefined {
  return ARTISTS.find((a) => a.id === id);
}

export function playlistOf(id: string | null): Playlist | undefined {
  return PLAYLISTS.find((p) => p.id === id);
}
