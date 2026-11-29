import { getCustomElement } from './gui-service'
import { buildCustomElName } from './gui-utils'
import { FormHTMLElement } from "../models/common.model";
import {
  Directive, ElementRef, Renderer2, ViewContainerRef, Injector,
  ComponentRef, ChangeDetectorRef, Type
} from '@angular/core';

@Directive()
export class GuiDirectiveBody {
  private element: FormHTMLElement;
  private customComponentRef: ComponentRef<any> | null = null;
  private placeholderElement: HTMLElement | null = null;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private viewContainerRef: ViewContainerRef,
    private injector: Injector,
    private cdr: ChangeDetectorRef,
    private wrapperType: Type<any>,
    private inputs: Record<string, any> = {},
    private outputs: Record<string, (event: any) => void> = {}
  ) {
    this.element = this.el.nativeElement;
  }

  public async resolve() {
    try {
      const elementKey = buildCustomElName(this.element);
      const customElementName = await getCustomElement(elementKey);
      this.hideOriginal();
      this.clearError();

      const componentRef = this.viewContainerRef.createComponent(this.wrapperType, {
        injector: this.injector,
      });

      this.customComponentRef = componentRef;
      const instance = componentRef.instance;
      instance.componentName = customElementName;
      instance.inputs = { ...this.inputs, type: this.inputs['type'] ?? this.element.type };
      instance.outputs = this.outputs;
      this.cdr.detectChanges();
    } catch (e: unknown) {
      const text = (e instanceof Error) ? e.message : String(e);
      this.showError('Failed to load custom element. ' + text);
    }
  }

  private showError(message: string) {
    this.hideOriginal();
    this.clearError();

    const el = this.renderer.createElement('div');
    this.renderer.setProperty(el, 'textContent', message);
    this.renderer.setStyle(el, 'color', 'red');
    this.renderer.setStyle(el, 'border', '1px solid red');
    this.renderer.setStyle(el, 'padding', '5px');
    this.renderer.insertBefore(this.element.parentNode, el, this.element.nextSibling);
    this.placeholderElement = el;
  }

  private clearError() {
    if (this.placeholderElement?.parentNode) {
      this.renderer.removeChild(this.placeholderElement.parentNode, this.placeholderElement);
      this.placeholderElement = null;
    }
  }

  private hideOriginal() {
    this.renderer.setStyle(this.element, 'display', 'none');
    this.renderer.setAttribute(this.element, 'aria-hidden', 'true');
  }

  ngOnDestroy() {
    this.customComponentRef?.destroy();
    this.clearError();
  }
}
