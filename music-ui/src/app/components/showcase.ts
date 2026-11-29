import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { PlayerService } from '../lib/player.service';
import {
  MOCK_ALBUMS,
  MOCK_ARTISTS,
  MOCK_CHAT,
  MOCK_GENRES,
  MOCK_LYRICS_INDEX,
  MOCK_PERFORMANCE,
  MOCK_RELEASES,
  MOCK_STEMS,
  MOCK_TRACKS,
} from '../lib/data/mock-data';
import {
  ContentItem,
  CrudOperation,
  LyricHit,
  MuiAlbumDetails,
  MuiAlbumGrid,
  MuiArtistDetails,
  MuiAudioPlayer,
  MuiChatBubble,
  MuiChatInterface,
  MuiCrudConfirmation,
  MuiCrudUiShowcase,
  MuiEqualizer,
  MuiMashupCreator,
  MuiMediaCard,
  MuiMiniPlayer,
  MuiPerformanceChart,
  MuiPixelGenerator,
  MuiPlaylist,
  MuiPresenceBadge,
  MuiReleaseCalendar,
  MuiSongCardPlayer,
  MuiSongDetails,
  MuiSongLyrics,
  MuiSongLyricsSearch,
  MuiSongSearch,
  MuiStemPlayer,
  MuiTheoryVisualizer,
  MuiVisualizer,
  MuiVolumeControl,
  MuiWaveform,
  SearchFilter,
  Stem,
  VisualizerMode,
} from '../lib/music-ui';
import { ChatMessage } from '../lib/models';

/** One section per library category, everything wired to PlayerService. */
@Component({
  selector: 'app-showcase',
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MuiAlbumDetails,
    MuiAlbumGrid,
    MuiArtistDetails,
    MuiAudioPlayer,
    MuiChatBubble,
    MuiChatInterface,
    MuiCrudConfirmation,
    MuiCrudUiShowcase,
    MuiEqualizer,
    MuiMashupCreator,
    MuiMediaCard,
    MuiMiniPlayer,
    MuiPerformanceChart,
    MuiPixelGenerator,
    MuiPlaylist,
    MuiPresenceBadge,
    MuiReleaseCalendar,
    MuiSongCardPlayer,
    MuiSongDetails,
    MuiSongLyrics,
    MuiSongLyricsSearch,
    MuiSongSearch,
    MuiStemPlayer,
    MuiTheoryVisualizer,
    MuiVisualizer,
    MuiVolumeControl,
    MuiWaveform,
  ],
})
export class Showcase {
  protected readonly p = inject(PlayerService);

  protected readonly tracks = MOCK_TRACKS;
  protected readonly albums = MOCK_ALBUMS;
  protected readonly artists = MOCK_ARTISTS;
  protected readonly releases = MOCK_RELEASES;
  protected readonly genres = MOCK_GENRES;
  protected readonly lyricIndex: LyricHit[] = MOCK_LYRICS_INDEX;
  protected readonly MOCK_PERFORMANCE = MOCK_PERFORMANCE;

  /** Named fixtures used across sections. */
  protected readonly cosmic = this.tracks.find((t) => t.id === 'T01')!;
  protected readonly cardTrack = this.tracks.find((t) => t.id === 'T03')!;
  protected readonly vocalTrack = this.tracks.find((t) => t.id === 'T06')!;
  protected readonly grooveTrack = this.tracks.find((t) => t.id === 'T05')!;
  protected readonly artistTracks = MOCK_TRACKS.filter((t) => t.artist === this.artists[0].name);
  protected readonly album3 = MOCK_ALBUMS.find((a) => a.id === 'AL3')!;
  protected readonly album3Tracks = MOCK_TRACKS.filter((t) => t.album === this.album3.title);

  // Playback
  protected readonly featured = computed(() => this.p.current() ?? this.cosmic);
  protected readonly selectedTrackId = signal<string | null>(null);
  protected readonly stems = signal<Stem[]>(MOCK_STEMS.map((s) => ({ ...s })));
  protected readonly cardPlaying = computed(
    () => this.p.current()?.id === this.cardTrack.id && this.p.isPlaying(),
  );

  // Visualization
  protected readonly vizMode = signal<VisualizerMode>('bar');
  protected readonly vizModes: readonly VisualizerMode[] = ['bar', 'circle', 'wave'];
  protected readonly eqGains = signal<number[]>([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  protected readonly eqPreset = signal('Flat');
  protected readonly searchQuery = signal('');
  protected readonly lyricsQuery = signal('');
  protected readonly searchFilter = signal<SearchFilter>('All');

  // Chat & collaboration
  protected readonly crudItems = signal<ContentItem[]>([
    { id: 'C1', label: 'Friday Drive', detail: '14 tracks • synthwave, funk' },
    { id: 'C2', label: 'Deep Work', detail: '8 tracks • ambient' },
    { id: 'C3', label: 'Demo Mix v3', detail: '5 tracks • archived' },
  ]);
  protected readonly chatMessages = signal<ChatMessage[]>(MOCK_CHAT.map((m) => ({ ...m })));
  protected readonly chatTyping = signal(false);
  protected readonly confirmOpen = signal(true);
  protected readonly confirmOp = signal<CrudOperation>('update');
  protected readonly confirmDiff = ['positions: #7 -> #1', 'tags: +synthwave'];

  // Creative
  protected readonly pixelGrid = signal<number[]>([]);
  protected readonly mashupZoom = signal(1);
  protected readonly mashupStretch = signal(100);
  protected readonly mashupStemA = signal(0.9);
  protected readonly mashupStemB = signal(0.8);

  protected onTrackPlay(track: (typeof MOCK_TRACKS)[number]): void {
    this.selectedTrackId.set(track.id);
    this.p.togglePlay(track);
  }

  protected onEqAuto(): void {
    this.eqGains.set(Array.from({ length: 10 }, () => Math.round((Math.random() * 16 - 8) * 2) / 2));
    this.eqPreset.set('Auto');
  }

  protected onEqSave(gains: number[]): void {
    this.eqPreset.set('Custom');
    console.log('[music-ui showcase] preset saved', gains);
  }

  protected onChatSend(text: string): void {
    this.chatTyping.set(true);
    setTimeout(() => {
      this.chatMessages.update((list) => [
        ...list,
        {
          id: `A${Date.now().toString(36)}`,
          author: 'MusicUI Assistant',
          text: `Done — processed "${text}". 1 CRUD operation applied to the catalog.`,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
          own: false,
          kind: 'crud',
        },
      ]);
      this.chatTyping.set(false);
    }, 900);
  }

  protected onConfirm(): void {
    console.log('[music-ui showcase] CRUD confirmed');
  }
}
