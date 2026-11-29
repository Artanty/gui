import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { cn } from '../utils';

/**
 * `<button ui-switch [(ngModel)]="enabled">` — shadcn-style switch backed by
 * the native button with `role="switch"`, works with Reactive/Template forms.
 */
@Component({
  selector: 'button[ui-switch]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiSwitch),
      multi: true,
    },
  ],
  template: `<span [class]="thumbClasses()"></span>`,
  host: {
    type: 'button',
    role: 'switch',
    '[attr.aria-checked]': 'checked()',
    '[attr.data-state]': 'checked() ? "checked" : "unchecked"',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[class]': 'classes()',
    '(click)': 'toggle()',
  },
})
export class UiSwitch implements ControlValueAccessor {
  /** Extra Tailwind classes merged in from the consumer. */
  readonly class = input('');

  protected readonly checked = signal(false);
  protected readonly disabled = signal(false);

  protected readonly classes = computed(() =>
    cn(
      `inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent
       shadow-xs transition-all outline-none disabled:cursor-not-allowed disabled:opacity-50
       focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
       data-[state=checked]:bg-primary data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80`,
      this.class(),
    ),
  );

  protected readonly thumbClasses = computed(() =>
    cn(
      'pointer-events-none block size-4 rounded-full bg-background ring-0 transition-transform',
      this.checked() ? 'translate-x-[calc(1.15rem-4px)]' : 'translate-x-0',
    ),
  );

  protected toggle(): void {
    if (this.disabled()) {
      return;
    }
    this.checked.update((v) => !v);
    this._onChange(this.checked());
    this._onTouched();
  }

  writeValue(value: unknown): void {
    this.checked.set(value === true);
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this._onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  private _onChange: (value: unknown) => void = () => {};
  private _onTouched: () => void = () => {};
}
