import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AuiButton,
  AuiCycleButton,
  AuiFilmstripBoolean,
  AuiFilmstripContinuous,
  AuiFilmstripDiscrete,
  AuiImageKnob,
  AuiImageRotarySwitch,
  AuiImageSwitch,
  AuiKeys,
  AuiKnob,
  AuiSlider,
  AuiSize,
  ContinuousParameterDef,
  DiscreteOption,
  KeyEvent,
  decibelFormatter,
  frequencyFormatter,
} from '../lib/aui';

/** Wrap an SVG string as a data URI usable by <image href>. */
function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Vertical film-strip sprite: `frames` cap rotations, one frame each. */
function makeFilmstrip(frames: number, fw = 64, fh = 64, hue = 204): string {
  const frameSvgs: string[] = [];
  for (let i = 0; i < frames; i++) {
    const n = frames === 1 ? 0 : i / (frames - 1);
    const angle = -135 + n * 270;
    frameSvgs.push(
      `<g transform="translate(0 ${i * fh})">` +
        `<rect width="${fw}" height="${fh}" rx="10" fill="hsl(${hue} 30% 16%)"/>` +
        `<circle cx="${fw / 2}" cy="${fh / 2}" r="${fw * 0.3}" fill="hsl(${hue} 20% 28%)"/>` +
        `<line x1="${fw / 2}" y1="${fh / 2}" x2="${fw / 2}" y2="${fh / 2 - fw * 0.22}" stroke="hsl(${hue} 90% 65%)" stroke-width="4" stroke-linecap="round" transform="rotate(${angle} ${fw / 2} ${fh / 2})"/>` +
        `</g>`,
    );
  }
  return svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fw}" height="${fh * frames}" viewBox="0 0 ${fw} ${fh * frames}">${frameSvgs.join('')}</svg>`,
  );
}

/** Single rotating knob artwork (pointer cap). */
function makeKnobImage(hue = 204): string {
  return svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
      `<circle cx="48" cy="48" r="44" fill="hsl(${hue} 25% 18%)" stroke="hsl(${hue} 30% 30%)" stroke-width="2"/>` +
      `<circle cx="48" cy="48" r="30" fill="hsl(${hue} 22% 26%)"/>` +
      `<line x1="48" y1="48" x2="48" y2="20" stroke="hsl(${hue} 90% 68%)" stroke-width="6" stroke-linecap="round"/>` +
      `</svg>`,
  );
}

/** Two-state switch artwork. */
function makeSwitchImage(on: boolean): string {
  return svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
      `<rect x="8" y="8" width="80" height="80" rx="14" fill="${on ? 'hsl(160 95% 38%)' : 'hsl(0 0% 20%)'}"/>` +
      `<circle cx="48" cy="48" r="18" fill="${on ? 'hsl(160 90% 70%)' : 'hsl(0 0% 35%)'}"/>` +
      `</svg>`,
  );
}

const FREQ_PARAM: ContinuousParameterDef = {
  paramId: 'freq',
  label: 'Frequency',
  min: 20,
  max: 20000,
  unit: 'Hz',
  scale: 'log',
  defaultValue: 440,
};

const GAIN_PARAM: ContinuousParameterDef = {
  paramId: 'gain',
  label: 'Gain',
  min: -24,
  max: 24,
  unit: 'dB',
  bipolar: true,
  defaultValue: 0,
};

@Component({
  selector: 'app-showcase',
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AuiKnob,
    AuiSlider,
    AuiButton,
    AuiCycleButton,
    AuiKeys,
    AuiFilmstripContinuous,
    AuiFilmstripDiscrete,
    AuiFilmstripBoolean,
    AuiImageKnob,
    AuiImageRotarySwitch,
    AuiImageSwitch,
  ],
})
export class Showcase {
  // Vector controls
  protected readonly freq = signal(440);
  protected readonly gain = signal(0);
  protected readonly mix = signal(0.35);
  protected readonly level = signal(0.6);
  protected readonly outputOn = signal(false);
  protected readonly momentary = signal(false);
  protected readonly mode = signal<'mono' | 'stereo' | 'sidechain'>('stereo');
  protected readonly heldNotes = signal<number[]>([]);
  protected readonly lastNote = signal<string | null>(null);

  // Raster controls (sprites generated at runtime)
  protected readonly stripHref = makeFilmstrip(11);
  protected readonly discreteHref = makeFilmstrip(4, 64, 64, 252);
  protected readonly booleanHref = makeFilmstrip(2, 64, 64, 160);
  protected readonly knobHref = makeKnobImage();
  protected readonly switchHref = makeKnobImage(252);
  protected readonly onHref = makeSwitchImage(true);
  protected readonly offHref = makeSwitchImage(false);

  protected readonly stripValue = signal(0.3);
  protected readonly wave = signal<'sine' | 'saw' | 'square'>('saw');
  protected readonly bypass = signal(false);
  protected readonly imgKnob = signal(0.7);
  protected readonly stepValue = signal('stereo');
  protected readonly switchOn = signal(true);

  protected readonly modeOptions: DiscreteOption[] = [
    { value: 'mono', label: 'M' },
    { value: 'stereo', label: 'S' },
    { value: 'sidechain', label: 'SC' },
  ];

  protected readonly waveOptions: DiscreteOption[] = [
    { value: 'sine', label: 'SIN' },
    { value: 'saw', label: 'SAW' },
    { value: 'square', label: 'SQR' },
  ];

  protected readonly sizes: AuiSize[] = ['xsmall', 'small', 'normal', 'large', 'xlarge'];

  protected readonly FREQ_PARAM = FREQ_PARAM;
  protected readonly GAIN_PARAM = GAIN_PARAM;
  protected readonly frequencyFormatter = frequencyFormatter;
  protected readonly decibel = decibelFormatter;

  protected onNote(event: KeyEvent): void {
    this.lastNote.set(`${event.note} ${event.active ? 'on' : 'off'}`);
  }
}
