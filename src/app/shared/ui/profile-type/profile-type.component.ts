import { FocusMonitor } from '@angular/cdk/a11y';
import { BooleanInput, coerceBooleanProperty } from '@angular/cdk/coercion';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  HostBinding,
  HostListener,
  Input,
  OnDestroy,
  Output,
  ViewEncapsulation
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CnhIconName } from '@cnh/design-system/icons';

export class CpmProfileTypeChange {
  /** The source of the event. */
  public source!: ProfileTypeComponent;
  /** The new `checked` value of the toggle button. */
  public checked!: boolean;
  public value!: string | number | boolean | null;
}

@Component({
  selector: 'cpm-profile-type',
  exportAs: 'cpmProfileType',
  templateUrl: 'profile-type.component.html',
  styleUrls: ['./profile-type.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ProfileTypeComponent),
      multi: true
    }
  ]
})
export class ProfileTypeComponent implements ControlValueAccessor, AfterViewInit, OnDestroy {
  @HostBinding('attr.role') readonly hostRole = 'button';

  @HostBinding('attr.tabindex')
  private get hostTabIndex() {
    return this.disabled ? null : 0;
  }

  @HostBinding('class') hostClass = 'cpm-profile-type';

  @HostBinding('class.cpm-profile-type--checked')
  private get isChecked() {
    return this.checked;
  }

  @Input()
  public icon!: CnhIconName;

  @HostBinding('attr.disabled')
  @HostBinding('class.cpm-profile-type--disabled')
  private get isDisabled() {
    return this.disabled || null;
  }

  @HostListener('click')
  @HostListener('keyup.enter')
  @HostListener('keyup.space')
  private onClick() {
    this.handleClick();
  }

  /** Type description */
  @Input()
  public label: string = '';
  @Input()
  public tooltip: string = '';

  private _inactive: boolean = false;

  /** Whether the toggle button is checked. */
  @Input()
  public set checked(value: BooleanInput) {
    const checked = coerceBooleanProperty(value);

    if (checked != this.checked) {
      this._checked = checked;
      this._cdr.markForCheck();
    }
  }
  public get checked(): boolean {
    return this._checked;
  }
  private _checked = false;

  @Input()
  public set disabled(value: BooleanInput) {
    this._disabled = coerceBooleanProperty(value);
  }
  public get disabled(): boolean {
    return this._disabled;
  }
  private _disabled: boolean = false;

  public get inactive(): boolean {
    return this._inactive;
  }

  @Input()
  public set inactive(value: BooleanInput) {
    this._inactive = coerceBooleanProperty(value);
  }

  @HostBinding('class.cpm-profile-type--inactive')
  private get isInactive() {
    return this.inactive;
  }

  @Output() readonly profileChange = new EventEmitter<CpmProfileTypeChange>();

  @Input()
  public profileName: string | number | boolean | null = null;

  /**
   * The method to be called in order to update ngModel.
   * Now `ngModel` binding is not supported in multiple selection mode.
   */
  private _controlValueAccessorChangeFn: (value: unknown) => void = () => {};

  /** onTouch function registered via registerOnTouch (ControlValueAccessor). */
  private _onTouched: () => unknown = () => {};

  constructor(private _elementRef: ElementRef, private _focusMonitor: FocusMonitor, private _cdr: ChangeDetectorRef) {}

  ngAfterViewInit() {
    this._focusMonitor.monitor(this._elementRef, true);
  }

  ngOnDestroy() {
    this._focusMonitor.stopMonitoring(this._elementRef);
  }

  public writeValue(value: string | number | boolean | null) {
    this.checked = !!value;
  }

  public toggle(): void {
    this.checked = !this.checked;
    this._controlValueAccessorChangeFn(this.checked ? this.profileName : null);
  }

  public registerOnChange(fn: (value: unknown) => void) {
    this._controlValueAccessorChangeFn = fn;
  }

  public registerOnTouched(fn: () => unknown) {
    this._onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean) {
    this.disabled = isDisabled;
  }

  public handleClick(): void {
    if (!this.disabled && !this.inactive) {
      this._checked = !this._checked;
      this._emitChangeEvent();
    }
  }

  private _emitChangeEvent() {
    this._controlValueAccessorChangeFn(this.checked ? this.profileName : null);
    this.profileChange.emit(this._createChangeEvent(this.checked));

    // Assigning the value again here is redundant, but we have to do it in case it was
    // changed inside the `change` listener which will cause the input to be out of sync.
    if (this._elementRef) {
      this._elementRef.nativeElement.checked = this.checked;
    }
  }

  private _createChangeEvent(isChecked: boolean): CpmProfileTypeChange {
    const event = new CpmProfileTypeChange();

    event.source = this;
    event.checked = isChecked;
    event.value = this.profileName;

    return event;
  }
}
