import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';

const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
/** Circle of fifths order starting from C. */
const FIFTHS = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5] as const;

/**
 * Music-theory helper: an interactive circle of fifths. Select a key to see
 * its mode and a suggested chord progression; `[key]` supports "Am", "C#",
 * "Fm" and similar forms.
 */
@Component({
  selector: 'mui-theory-visualizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full max-w-sm rounded-xl border bg-card p-5 shadow-sm">
      <h3 class="text-sm font-semibold">Circle of Fifths</h3>

      <div class="mt-2 flex justify-center">
        <svg viewBox="0 0 240 240" class="size-56" role="group" aria-label="Circle of fifths">
          @for (seg of outerSegments(); track seg.note) {
            <path
              [attr.d]="seg.path"
              [attr.fill]="seg.selected ? 'var(--primary)' : 'var(--accent)'"
              [attr.fill-opacity]="seg.selected ? 1 : 0.5"
              class="cursor-pointer transition-all hover:fill-opacity-80"
              (click)="select(seg.label)"
            />
            <text
              [attr.x]="seg.textX"
              [attr.y]="seg.textY"
              text-anchor="middle"
              dominant-baseline="middle"
              [attr.fill]="seg.selected ? 'var(--primary-foreground)' : 'var(--foreground)'"
              class="pointer-events-none text-[13px] font-semibold"
            >{{ seg.label }}</text>
          }
          @for (seg of innerSegments(); track seg.note) {
            <path
              [attr.d]="seg.path"
              [attr.fill]="seg.selected ? 'var(--primary)' : 'var(--muted)'"
              [attr.fill-opacity]="seg.selected ? 0.9 : 0.35"
              class="cursor-pointer transition-all"
              (click)="select(seg.label)"
            />
            <text
              [attr.x]="seg.textX"
              [attr.y]="seg.textY"
              text-anchor="middle"
              dominant-baseline="middle"
              [attr.fill]="seg.selected ? 'var(--primary-foreground)' : 'var(--muted-foreground)'"
              class="pointer-events-none text-[10px] font-medium"
            >{{ seg.label }}</text>
          }
        </svg>
      </div>

      <div class="mt-3 text-center">
        <div class="text-3xl font-bold">{{ parsed().label }}</div>
        <div class="text-xs text-muted-foreground">{{ parsed().minor ? 'minor' : 'major' }} key</div>
      </div>

      <div class="mt-4 flex flex-wrap justify-center gap-1.5">
        @for (chord of progression(); track chord) {
          <span class="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium">
            {{ chord }}
          </span>
        }
      </div>
      <p class="mt-2 text-center text-[11px] text-muted-foreground">
        Suggested progression • click any key to change
      </p>
    </div>
  `,
})
export class MuiTheoryVisualizer {
  /** Current key, e.g. "Am", "C#", "F". Two-way bindable. */
  readonly key = model('Am');

  protected readonly parsed = computed(() => parseKey(this.key()));
  protected readonly tonic = computed(() => this.parsed().tonic);

  private segment(index: number, minor: boolean): Segment {
    const start = index * 30 - 105; // rotate so C is at 12 o'clock
    const end = start + 30;
    const [r1, r2] = minor ? [52, 78] : [84, 110];
    const label = noteName(FIFTHS[index]) + (minor ? 'm' : '');
    const note = noteName(FIFTHS[index]);
    const selected = minor
      ? this.parsed().minor && this.tonic() === note
      : !this.parsed().minor && this.tonic() === note;
    const mid = ((start + end) / 2) * (Math.PI / 180);
    const tr = (r1 + r2) / 2;
    return {
      path: annulusSector(120, 120, r1, r2, start, end),
      textX: 120 + Math.cos(mid) * tr,
      textY: 120 + Math.sin(mid) * tr,
      label,
      note,
      selected,
    };
  }

  protected readonly outerSegments = computed(() =>
    FIFTHS.map((_, i) => this.segment(i, false)),
  );
  protected readonly innerSegments = computed(() => FIFTHS.map((_, i) => this.segment(i, true)));

  protected readonly progression = computed(() => {
    const base = this.tonic();
    const offsets = this.parsed().minor ? [0, 8, 3, 10] : [0, 7, 9, 5];
    const root = (SHARPS as readonly string[]).indexOf(base);
    return offsets.map((o) => {
      const note = SHARPS[(root + o) % 12];
      if (this.parsed().minor) {
        return o === 0 ? note + 'm' : note;
      }
      return o === 9 ? note + 'm' : note;
    });
  });

  protected select(label: string): void {
    this.key.set(label);
  }
}

interface Segment {
  path: string;
  textX: number;
  textY: number;
  label: string;
  note: string;
  selected: boolean;
}

function noteName(semitone: number): string {
  return SHARPS[semitone];
}

/** Parse "Am", "C#", "Fm", "G#m" into tonic + mode. */
function parseKey(key: string): { label: string; tonic: string; minor: boolean } {
  const match = /^([A-G])([#b]?)(m|min|minor)?$/i.exec(key.trim());
  if (!match) return { label: key, tonic: 'C', minor: false };
  let tonic = match[1].toUpperCase() + match[2];
  if (match[2] === 'b') {
    // Normalize flats to sharps for the segment lookup.
    const flatMap: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
    tonic = flatMap[tonic] ?? tonic;
  }
  return { label: key.trim(), tonic, minor: Boolean(match[3]) };
}

/** Annular sector path (SVG) between two angles in degrees. */
function annulusSector(
  cx: number,
  cy: number,
  r1: number,
  r2: number,
  a1deg: number,
  a2deg: number,
): string {
  const a1 = a1deg * (Math.PI / 180);
  const a2 = a2deg * (Math.PI / 180);
  const x1 = cx + Math.cos(a1) * r2;
  const y1 = cy + Math.sin(a1) * r2;
  const x2 = cx + Math.cos(a2) * r2;
  const y2 = cy + Math.sin(a2) * r2;
  const x3 = cx + Math.cos(a2) * r1;
  const y3 = cy + Math.sin(a2) * r1;
  const x4 = cx + Math.cos(a1) * r1;
  const y4 = cy + Math.sin(a1) * r1;
  const large = a2deg - a1deg > 180 ? 1 : 0;
  return [
    `M ${x1} ${y1}`,
    `A ${r2} ${r2} 0 ${large} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${r1} ${r1} 0 ${large} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ');
}
