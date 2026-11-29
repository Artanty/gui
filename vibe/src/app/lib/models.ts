export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  albumId: string;
  duration: number;
  plays?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  year: number;
  type: 'Album' | 'Single' | 'EP';
  trackIds: string[];
  copyright: string;
  description: string;
}

export interface Artist {
  id: string;
  name: string;
  bio: string;
  monthlyListeners: number;
  cities: string[];
  relatedIds: string[];
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  owner: string;
  followers: string;
  trackIds: string[];
}

export interface Genre {
  id: string;
  name: string;
  color: string;
  textDark?: boolean;
}

export interface VideoCard {
  id: string;
  title: string;
  artist: string;
  duration: string;
  seed: string;
}
