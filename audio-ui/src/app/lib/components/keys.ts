import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { AuiSize } from '../core/types';
import { isWhiteKey, noteToNoteNum } from '../core/notes';
import { cn } from '../utils';

export interface KeyEvent {
  /** MIDI note number 0..127. */
  note: number;
  active: boolean;
}

interface KeyLayout {
  midi: number;
  white: boolean;
  /** White-key index for white keys; anchor white index for black keys. */
  index: number;
}

/**
 * Piano keyboard visualization/interaction. Pointer down/up plays notes;
 * sliding across keys (glissando) re-triggers. Multi-touch works since
 * each pointer id is tracked separately.
 */
@Component({
  selector: 'aui-keys',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"group"',
    '[attr.aria-label]': '"Piano keyboard"',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerUp($event)',
    '(pointerleave)': 'onPointerLeave($event)',
  },
  template: `
    <svg viewBox="0 0 100 40" class="block h-auto w-full" preserveAspectRatio="none">
      @for (key of whites(); track key.midi) {
        <rect
          [attr.x]="key.x" y="0" [attr.width]="key.w" height="40"
          [attr.rx]="1.5"
          [attr.fill]="ivoryFill(key.midi)"
          [attr.stroke]="'var(--aui-ebony-stroke, #222)'"
          stroke-width="0.5"
          [attr.data-midi]="key.midi"
          class="key"
        />
      }
      @for (key of blacks(); track key.midi) {
        <rect
          [attr.x]="key.x" y="0" [attr.width]="key.w" height="24"
          [attr.rx]="1.5"
          [attr.fill]="ebonyFill(key.midi)"
          [attr.data-midi]="key.midi"
          class="key"
        />
      }
    </svg>
  `,
  styles: `
    :host {
      display: block;
      width: calc(var(--aui-unit) * 5 * var(--aui-mult, 1.5));
      touch-action: none;
      user-select: none;
    }
    .key {
      cursor: pointer;
    }
  `,
})
export class AuiKeys {
  /** Number of keys (1..128). */
  readonly nbKeys = input(25);
  /** Starting note name, e.g. "C", "A", "F#". */
  readonly startKey = input('C');
  /** Octave of the starting note. */
  readonly startOctave = input(4);
  readonly octaveShift = input(0);
  /** Controlled set of held notes (note names or MIDI numbers). */
  readonly notesOn = model<number[]>([]);
  readonly keyStyle = input<'theme' | 'classic' | 'classic-inverted'>('theme');
  readonly size = input<AuiSize>('normal');
  readonly color = input('var(--aui-primary-color)');

  readonly noteChange = output<KeyEvent>();

  private readonly pressedPointers = new Map<number, number>(); // pointerId → midi
  /** Locally pressed notes merged into the visual state. */
  private readonly localPressed = signal<Set<number>>(new Set());

  protected readonly hostClass = computed(() => cn('aui-control', `aui-size-${this.size()}`));

  private readonly startMidi = computed(() => {
    const name = this.startKey();
    const note = name.length === 1 ? `${name}${this.startOctave()}` : name;
    return noteToNoteNum(note) + this.octaveShift() * 12;
  });

  private readonly layout = computed<KeyLayout[]>(() => {
    const keys: KeyLayout[] = [];
    for (let i = 0; i < Math.min(128, Math.max(1, this.nbKeys())); i++) {
      const midi = Math.min(127, Math.max(0, this.startMidi() + i));
      keys.push({ midi, white: isWhiteKey(midi), index: i });
    }
    return keys;
  });

  /** White keys with SVG x/width computed from their count. */
  protected readonly whites = computed(() => {
    const whiteKeys = this.layout().filter((k) => k.white);
    const count = whiteKeys.length || 1;
    const w = 100 / count;
    return whiteKeys.map((k, i) => ({ ...k, x: i * w, w: w - 0.4 }));
  });

  /** Black keys anchored between their neighboring white keys. */
  protected readonly blacks = computed(() => {
    const whiteKeys = this.layout().filter((k) => k.white);
    const count = whiteKeys.length || 1;
    const w = 100 / count;
    const blackKeys = this.layout().filter((k) => !k.white);
    return blackKeys.map((k) => {
      // Anchor: index of the first white key below this black key.
      const whitesBefore = whiteKeys.filter((wk) => wk.midi < k.midi).length;
      const x = whitesBefore * w - w * 0.3;
      return { ...k, x: Math.max(0, x), w: w * 0.6 };
    });
  });

  protected ivoryFill(midi: number): string {
    const active = this.isActive(midi);
    if (this.keyStyle() === 'classic') return active ? this.color() : '#f8f6f0';
    if (this.keyStyle() === 'classic-inverted') return active ? this.color() : '#222226';
    return active ? this.color() : 'color-mix(in srgb, ' + this.color() + ' 8%, transparent)';
  }

  protected ebonyFill(midi: number): string {
    const active = this.isActive(midi);
    if (this.keyStyle() === 'classic') return active ? this.color() : '#1b1b1f';
    if (this.keyStyle() === 'classic-inverted') return active ? this.color() : '#f8f6f0';
    return active ? this.color() : 'color-mix(in srgb, var(--aui-text-color) 85%, transparent)';
  }

  private isActive(midi: number): boolean {
    return this.localPressed().has(midi) || this.notesOn().includes(midi);
  }

  /** Find the midi note under an event via hit-testing data attributes. */
  private midiAt(event: PointerEvent): number | null {
    const target = event.target as HTMLElement;
    if (target?.classList?.contains('key')) {
      const midi = Number(target.getAttribute('data-midi'));
      if (Number.isFinite(midi)) return midi;
    }
    return null;
  }

  protected onPointerDown(event: PointerEvent): void {
    const midi = this.midiAt(event);
    if (midi === null) return;
    this.pressedPointers.set(event.pointerId, midi);
    this.setActive(midi, true);
  }

  protected onPointerMove(event: PointerEvent): void {
    // Glissando: only for pointers already holding a key.
    if (!this.pressedPointers.has(event.pointerId)) return;
    const midi = this.midiAt(event);
    const held = this.pressedPointers.get(event.pointerId)!;
    if (midi !== null && midi !== held) {
      this.setActive(held, false);
      this.pressedPointers.set(event.pointerId, midi);
      this.setActive(midi, true);
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    const held = this.pressedPointers.get(event.pointerId);
    if (held === undefined) return;
    this.pressedPointers.delete(event.pointerId);
    this.setActive(held, false);
  }

  protected onPointerLeave(event: PointerEvent): void {
    // Mouse leaves the keyboard while pressed → release.
    if (event.pointerType === 'mouse') this.onPointerUp(event);
  }

  private setActive(midi: number, active: boolean): void {
    this.localPressed.update((set) => {
      const next = new Set(set);
      if (active) next.add(midi);
      else next.delete(midi);
      return next;
    });
    if (active) {
      this.notesOn.update((list) => (list.includes(midi) ? list : [...list, midi]));
    } else {
      this.notesOn.update((list) => list.filter((n) => n !== midi));
    }
    this.noteChange.emit({ note: midi, active });
  }
}
