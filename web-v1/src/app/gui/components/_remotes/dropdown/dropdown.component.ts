import { CommonModule, DOCUMENT } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Inject, Input, OnDestroy, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { catchError, debounceTime, fromEvent, Observable, of, Subscription } from 'rxjs';

export interface DropdownItem {
  id: string;
  name: string;
  icon?: string;
  link?: string;
  
}

@Component({
  selector: 'gui-dropdown',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./dropdown.component.scss']
})
export class DropdownComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() position: 'auto' | 'left' | 'right' = 'auto';

  dropdownPosition: 'left' | 'right' = 'left'; // Default position
  dropdownStyles: any = {};
  @ViewChild('dropdownElement') dropdownElement!: ElementRef;

  @ViewChild('dropdownMenu') dropdownMenu!: ElementRef;

  // @Input() items: DropdownItem[] = [
  //   // { id: '1', name: "Profile", icon: "fa fa-user" },
  //   // { id: '2', name: "Settings", icon: "fa fa-cog" },
  //   // { id: '3', name: "Messages", icon: "fa fa-envelope" },
  //   // { id: '4', name: "Help", icon: "fa fa-question-circle" },
  //   // { id: '5', name: "Logout", icon: "fa fa-sign-out" }
  // ];
  @Input() set items(data: DropdownItem[]) {
    this.resolvedItems = data;
  }
  @Input() items$?: Observable<DropdownItem[]>;

  @Input() buttonText: string = ''; // ICON__OPTIONS
  @Input() buttonIcon: string = '';
  
  @Input() maxHeight: string = '300px';

  @Output() itemSelected = new EventEmitter<DropdownItem>();

  public resolvedItems: DropdownItem[] = [];
  public isOpen = false;

  loading: boolean = false;
  error: boolean = false;

  private resizeSub!: Subscription;
  private scrollSub!: Subscription;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private elementRef: ElementRef
  ) {}

  ngOnInit() {
    this.loadOptions();
  }

  ngAfterViewInit() {
    // Listen to window resize and scroll to reposition dropdown
    this.resizeSub = fromEvent(window, 'resize')
      .pipe(debounceTime(100))
      .subscribe(() => {
        if (this.isOpen) {
          this.calculatePosition();
        }
      });

    this.scrollSub = fromEvent(window, 'scroll')
      .pipe(debounceTime(50))
      .subscribe(() => {
        if (this.isOpen) {
          this.calculatePosition();
        }
      });
  }

  ngOnDestroy() {
    if (this.resizeSub) this.resizeSub.unsubscribe();
    if (this.scrollSub) this.scrollSub.unsubscribe();
  }

  private loadOptions() {
    if (this.items$) {
      this.loading = true;
      this.error = false;

      this.items$.pipe(
        catchError(() => {
          this.error = true;
          this.loading = false;
          return of([]);
        })
      ).subscribe((items: DropdownItem[]) => {
        this.resolvedItems = items;
        this.loading = false;
      });
    }
  }

  toggleDropdown(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    
    // Close all other dropdowns using custom event
    this.closeAllOtherDropdowns();
    
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      setTimeout(() => {
        this.calculatePosition()
      }, 0)
    }
  }

  private closeAllOtherDropdowns() {
    // Dispatch a custom event that other dropdowns can listen to
    const closeEvent = new CustomEvent('close-other-dropdowns', {
      detail: { source: this.elementRef.nativeElement },
      bubbles: true
    });
    
    this.document.dispatchEvent(closeEvent);
  }

  @HostListener('document:close-other-dropdowns', ['$event'])
  onCloseOtherDropdowns(event: Event) {
    // If this dropdown is not the source of the event and is open, close it
    const detail = (event as CustomEvent<{ source: unknown }>).detail;
    if (detail?.source !== this.elementRef.nativeElement && this.isOpen) {
      this.isOpen = false;
    }
  }

  onItemClick(item: DropdownItem, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    
    this.itemSelected.emit(item);
    this.isOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('gui-dropdown')) {
      this.isOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    this.isOpen = false;
  }

  private calculatePosition() {
    if (!this.dropdownElement?.nativeElement || !this.dropdownMenu?.nativeElement) {
      return;
    }
    
    const dropdownRect = this.dropdownElement.nativeElement.getBoundingClientRect();
    const menuElement = this.dropdownMenu.nativeElement;
    
    // Get menu dimensions (with display: block first)
    const originalDisplay = menuElement.style.display;
    menuElement.style.display = 'block';
    const menuWidth = menuElement.offsetWidth;
    const menuHeight = menuElement.offsetHeight;
    menuElement.style.display = originalDisplay;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const spaceOnRight = viewportWidth - dropdownRect.right;
    const spaceOnLeft = dropdownRect.left;

    if (this.position === 'auto') {
      if (spaceOnLeft <= menuWidth) {
        this.dropdownPosition = 'right'; // Menu aligns to left edge of button
      } else {
        this.dropdownPosition = 'left'; // Menu aligns to right edge of button
      }
    } else {
      this.dropdownPosition = this.position;
    }
    
    // Calculate vertical position (check if fits below, otherwise show above)
    // const spaceBelow = viewportHeight - dropdownRect.bottom;
    // const spaceAbove = dropdownRect.top;
    
    let topPosition: number | string;
    let bottomPosition: string = 'auto';
    
    this.dropdownStyles = {
      right: this.dropdownPosition === 'left' ? '22px' : `-${menuWidth}px`,
      // right: this.dropdownPosition === 'right' ? '8' : 'auto',
      // 'min-width': `${dropdownRect.width}px`,
      // 'max-height': this.maxHeight,
      // 'overflow-y': 'auto'
    };
  }
}