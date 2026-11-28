import { CommonModule } from '@angular/common';
import { Component, EventEmitter, forwardRef, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-number',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './input-number.component.html',
  styleUrl: './input-number.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputNumberComponent),
      multi: true
    }
  ]
})
export class InputNumberComponent implements OnInit, ControlValueAccessor {
  @Input() label: string = '';
  @Input() min: number = 0;
  @Input() max: number = 100;
  @Input() step: number = 1;
  @Input() name: string = 'input';
  
  // Add getter/setter for value to work with @Input
  @Input() set value(val: number) {
    this._value = val || 0;
  }
  get value(): number {
    return this._value;
  }
  
  @Input() set id(externalValue: string | number | undefined) {
    this.inputId = externalValue || String(Math.random())
  };
  
  @Output() valueChange = new EventEmitter<number>();
  
  private _value: number = 0;
  isFocused: boolean = false;
  disabled: boolean = false;
  inputId: string | number = String(Math.random())
  
  private onChange: (value: number) => void = () => {};
  private onTouched: () => void = () => {};
  
  ngOnInit(): void {
    this.min = this.min ?? 0;
    this.max = this.max ?? 100;
    this.step = this.step ?? 1;
  }
  
  increment(): void {
    if (!this.disabled && this.value < this.max) {
      this.updateValue(Math.min(this.value + this.step, this.max));
    }
  }
  
  decrement(): void {
    if (!this.disabled && this.value > this.min) {
      this.updateValue(Math.max(this.value - this.step, this.min));
    }
  }
  
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let newValue = parseFloat(input.value) || 0;
    newValue = Math.max(this.min, Math.min(this.max, newValue));
    this.updateValue(newValue);
  }
  
  private updateValue(newValue: number): void {
    this._value = newValue;
    this.onChange(this._value);
    this.valueChange.emit(this._value);
  }
  
  // ControlValueAccessor implementation
  writeValue(value: number): void {
    this._value = value || 0;
  }
  
  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }
  
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
  
  onFocus(): void {
    this.isFocused = true;
    this.onTouched();
  }
  
  onBlur(): void {
    this.isFocused = false;
  }
}
// import { CommonModule } from '@angular/common';
// import { Component, EventEmitter, forwardRef, Input, OnInit, Output } from '@angular/core';
// import { FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
// import { dd } from '../../../utilites/dd';

// @Component({
//   selector: 'app-number',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './input-number.component.html',
//   styleUrl: './input-number.component.scss',
//   providers: [
//     {
//       provide: NG_VALUE_ACCESSOR,
//       useExisting: forwardRef(() => InputNumberComponent),
//       multi: true
//     }
//   ]
// })
// export class InputNumberComponent implements OnInit {
//   @Input() label: string = '';
//   @Input() min: number = 0;
//   @Input() max: number = 100;
//   @Input() step: number = 1;

//   @Input() name: string = 'input';
 
//   @Input() set id(externalValue: string | number | undefined) {
//     this.inputId = externalValue || String(Math.random())
//   };
  
//   @Output() valueChange = new EventEmitter<number>();
  
//   value: number = 0;
//   isFocused: boolean = false;
//   disabled: boolean = false;
//   inputId: string | number = String(Math.random())
//   private onChange: (value: number) => void = () => {};
//   private onTouched: () => void = () => {};
//   ngOnInit(): void {
//     this.min = this.min ?? 0;
//     this.max = this.max ?? 100;
//     this.step = this.step ?? 1;
//   }
//   increment(): void {
//     if (!this.disabled && this.value < this.max) {
//       this.updateValue(Math.min(this.value + this.step, this.max));
//     }
//   }

//   decrement(): void {
//     if (!this.disabled && this.value > this.min) {
//       this.updateValue(Math.max(this.value - this.step, this.min));
//     }
//   }

//   onInput(event: Event): void {
//     const input = event.target as HTMLInputElement;
//     let newValue = parseFloat(input.value) || 0;
//     newValue = Math.max(this.min, Math.min(this.max, newValue));
//     this.updateValue(newValue);
//   }

//   private updateValue(newValue: number): void {
//     this.value = newValue;
//     this.onChange(this.value);
//     this.valueChange.emit(this.value);
//   }

//   // ControlValueAccessor implementation
//   writeValue(value: number): void {
//     this.value = value || 0;
//   }

//   registerOnChange(fn: (value: number) => void): void {
//     this.onChange = fn;
//   }

//   registerOnTouched(fn: () => void): void {
//     this.onTouched = fn;
//   }

//   setDisabledState(isDisabled: boolean): void {
//     this.disabled = isDisabled;
//   }

//   onFocus(): void {
//     this.isFocused = true;
//     this.onTouched();
//   }

//   onBlur(): void {
//     this.isFocused = false;
//   }
// } 