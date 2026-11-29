import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type IconName =
  | 'home' | 'home-outline' | 'search' | 'search-outline' | 'library' | 'library-outline'
  | 'settings' | 'settings-outline' | 'play' | 'pause' | 'prev' | 'next' | 'shuffle'
  | 'repeat' | 'heart' | 'heart-outline' | 'more-h' | 'more-v' | 'chevron-back'
  | 'chevron-forward' | 'chevron-down' | 'volume' | 'mute' | 'queue' | 'lyrics'
  | 'share' | 'star' | 'close' | 'download' | 'checkmark' | 'add' | 'globe' | 'moon'
  | 'musical-notes' | 'mail' | 'bell' | 'help' | 'information' | 'logo-github'
  | 'flame' | 'albums' | 'videocam' | 'grid' | 'play-sharp' | 'timer';

const FILLED: ReadonlySet<IconName> = new Set([
  'play', 'pause', 'prev', 'next', 'star', 'heart', 'play-sharp', 'logo-github',
]);

const PATHS: Record<IconName, string> = {
  'home': 'M3 11.5 12 4l9 7.5M5.5 10v9.5h5v-6h3v6h5V10',
  'home-outline': 'M3 11.5 12 4l9 7.5M5.5 10v9.5h5v-6h3v6h5V10',
  'search': 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4',
  'search-outline': 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4',
  'library': 'M5 4v16M10 4v16M14.5 5.5 19 19.5M19 4v16',
  'library-outline': 'M5 4v16M10 4v16M14.5 5.5 19 19.5M19 4v16',
  'settings': 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.5 7.5 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.5 7.5 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z',
  'settings-outline': 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.5 7.5 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.5 7.5 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z',
  'play': 'M8 5.14v13.72c0 .8.87 1.3 1.56.9l11.2-6.86a1.05 1.05 0 0 0 0-1.8L9.56 4.24A1.05 1.05 0 0 0 8 5.14Z',
  'pause': 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  'play-sharp': 'M7 4.5v15l13-7.5-13-7.5Z',
  'prev': 'M6 5h2.5v14H6zM20 5.6v12.8c0 .83-.92 1.33-1.62.9l-9.5-6.4a1.06 1.06 0 0 1 0-1.8l9.5-6.4c.7-.43 1.62.07 1.62.9Z',
  'next': 'M18 5h-2.5v14H18zM4 5.6v12.8c0 .83.92 1.33 1.62.9l9.5-6.4a1.06 1.06 0 0 0 0-1.8l-9.5-6.4C4.92 4.27 4 4.77 4 5.6Z',
  'shuffle': 'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  'repeat': 'M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3',
  'heart': 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z',
  'heart-outline': 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z',
  'more-h': 'M5 12h.01M12 12h.01M19 12h.01',
  'more-v': 'M12 5h.01M12 12h.01M12 19h.01',
  'chevron-back': 'M15 18l-6-6 6-6',
  'chevron-forward': 'M9 18l6-6-6-6',
  'chevron-down': 'M6 9l6 6 6-6',
  'volume': 'M11 5 6 9H2v6h4l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
  'mute': 'M11 5 6 9H2v6h4l5 4V5ZM22 9l-6 6M16 9l6 6',
  'queue': 'M4 6h16M4 12h16M4 18h10M19 15v6M22 18h-6',
  'lyrics': 'M5 5h14M5 10h14M5 15h9M5 20h5',
  'share': 'M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 15V3M7 8l5-5 5 5',
  'star': 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z',
  'close': 'M18 6 6 18M6 6l12 12',
  'download': 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  'checkmark': 'M20 6 9 17l-5-5',
  'add': 'M12 5v14M5 12h14',
  'globe': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z',
  'moon': 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
  'musical-notes': 'M9 18.5a3 3 0 1 1-2-2.83V6.2c0-.7.48-1.3 1.16-1.46l8-1.85A1.5 1.5 0 0 1 18 4.35v2.1c0 .7-.48 1.3-1.16 1.46L11 9.33v9.17',
  'mail': 'M3 6h18v12H3zM3 7l9 6 9-6',
  'bell': 'M18 9a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M10.3 20a2 2 0 0 0 3.4 0',
  'help': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
  'information': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 8h.01M12 11v6',
  'logo-github': 'M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
  'flame': 'M12 22c4.4 0 7-2.8 7-6.7 0-3.4-2.2-5.6-3.8-7.5-.9-1-1.9-2.3-2.2-3.8-2.6 1.6-4 3.9-4 6.1 0 1.2.3 2 .3 2S8 9.6 7.3 8.1C6 9.8 5 12 5 14.7 5 19.2 7.6 22 12 22Z',
  'albums': 'M4 4h16v16H4zM4 9h16M9 9v11',
  'videocam': 'M3 7a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM16 10.5l5-3.5v10l-5-3.5',
  'grid': 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  'timer': 'M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 10v4l2.5 2M9 2h6',
};

/**
 * Tiny inline icon set (Ionicons-inspired naming, stroke-based). Color
 * inherits from the parent via currentColor.
 */
@Component({
  selector: 'vb-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      [attr.fill]="isFilled() ? 'currentColor' : 'none'"
      [attr.stroke]="isFilled() ? 'none' : 'currentColor'"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      line-height: 0;
      flex-shrink: 0;
    }
  `,
})
export class VbIcon {
  readonly name = input.required<IconName>();
  readonly size = input(22);
  protected readonly path = computed(() => PATHS[this.name()]);
  protected readonly isFilled = computed(() => FILLED.has(this.name()));
}
