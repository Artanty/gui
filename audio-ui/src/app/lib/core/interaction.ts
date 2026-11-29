import { InteractionDirection, InteractionMode } from './types';
import { clamp01 } from './parameters';

/**
 * Drag/wheel/keyboard plumbing shared by all continuous-style controls.
 * Implemented with pointer capture, so no window-level listeners are
 * needed: after `setPointerCapture` the element keeps receiving
 * pointermove even when the cursor leaves the control.
 */
export class DragSession {
  readonly startX: number;
  readonly startY: number;

  constructor(start: PointerEvent) {
    this.startX = start.clientX;
    this.startY = start.clientY;
  }

  /** Positive delta = up / right / clockwise, in pixels (or degrees). */
  delta(current: PointerEvent, direction: InteractionDirection): number {
    const dx = current.clientX - this.startX;
    const dy = this.startY - current.clientY;
    switch (direction) {
      case 'vertical':
        return dy;
      case 'horizontal':
        return dx;
      case 'circular':
        return Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      case 'both':
      default:
        return Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    }
  }
}

/**
 * Wheel delta normalized to a "one notch ≈ 100" scale, sign-corrected so
 * scrolling up increases the value.
 */
export function wheelDelta(event: WheelEvent): number {
  const raw = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
  return -Math.sign(raw) * Math.min(100, Math.abs(raw));
}

/** Keyboard intent for continuous controls. */
export type KeyboardIntent = 'inc' | 'dec' | 'home' | 'end' | 'reset' | null;

export function keyboardIntent(event: KeyboardEvent): KeyboardIntent {
  switch (event.key) {
    case 'ArrowUp':
    case 'ArrowRight':
      return 'inc';
    case 'ArrowDown':
    case 'ArrowLeft':
      return 'dec';
    case 'Home':
      return 'home';
    case 'End':
      return 'end';
    case 'Escape':
      return 'reset';
    default:
      return null;
  }
}

export const DEFAULT_SENSITIVITY = 0.005;
/** ~200px for a full throw at the default sensitivity. */
export const PIXELS_PER_FULL_THROW = 1 / DEFAULT_SENSITIVITY;

export interface ContinuousInteractionConfig {
  mode: InteractionMode;
  direction: InteractionDirection;
  sensitivity: number;
  disabled: boolean;
  getNormalized(): number;
  onNormalizedChange(normalized: number): void;
  onKeyboard(intent: Exclude<KeyboardIntent, null>): void;
  onReset(): void;
}

const allowsDrag = (mode: InteractionMode) => mode === 'drag' || mode === 'both';
const allowsWheel = (mode: InteractionMode) => mode === 'wheel' || mode === 'both';

/**
 * Per-control interaction glue: instantiate with the host element and a
 * config getter, then forward the host listeners. Drag uses pointer
 * capture; wheel uses a preventDefault'ed listener; keyboard intents are
 * delegated to the control (quantization is control-specific).
 */
export class ContinuousInteractionController {
  private session: DragSession | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly cfg: () => ContinuousInteractionConfig,
  ) {}

  onPointerDown(event: PointerEvent): void {
    const c = this.cfg();
    if (c.disabled || !allowsDrag(c.mode)) return;
    this.session = new DragSession(event);
    try {
      this.host.setPointerCapture(event.pointerId);
    } catch {
      /* capture unsupported */
    }
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.session) return;
    const c = this.cfg();
    const delta = this.session.delta(event, c.direction);
    if (Math.abs(delta) > 0) {
      c.onNormalizedChange(clamp01(c.getNormalized() + delta * c.sensitivity));
    }
  }

  onPointerUp(event: PointerEvent): void {
    if (!this.session) return;
    this.session = null;
    try {
      this.host.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  }

  onWheel(event: WheelEvent): void {
    const c = this.cfg();
    if (c.disabled || !allowsWheel(c.mode)) return;
    event.preventDefault();
    c.onNormalizedChange(clamp01(c.getNormalized() + wheelDelta(event) * c.sensitivity));
  }

  onKeydown(event: KeyboardEvent): void {
    const intent = keyboardIntent(event);
    if (!intent || this.cfg().disabled) return;
    event.preventDefault();
    if (intent === 'reset') this.cfg().onReset();
    else this.cfg().onKeyboard(intent);
  }
}

