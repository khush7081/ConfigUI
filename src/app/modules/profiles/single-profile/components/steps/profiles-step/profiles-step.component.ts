import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { CpmProfileTypeChange } from '../../../../../../shared/ui/profile-type/profile-type.component';
import { ProfileSelection } from '../../../../services/profiles.model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { DEVICE_TYPES } from '@constants/profiles.constants';

@Component({
  selector: 'cpm-profiles-step',
  templateUrl: './profiles-step.component.html',
  styleUrls: ['./profiles-step.component.scss']
})
export class ProfilesStepComponent implements OnInit, OnDestroy {
  @Input() form!: UntypedFormGroup;
  @Input() generalInfoForm!: UntypedFormGroup;
  @Output() selectionChanged = new EventEmitter<CpmProfileTypeChange>();
  public isVisibleInlineMessage: boolean = false;
  private unsubscribeAll: Subject<void> = new Subject();
  public deviceTypes = DEVICE_TYPES;

  get inlineMessage(): string {
    return `${
      this.generalInfoForm.value.isUniversal
        ? 'For Universal configuration all available profiles for the device selected automatically.'
        : 'All available profiles are mandatory for the CM1X configuration, therefore selected automatically.'
    } You cannot deselect them.`;
  }

  get isPCMXOrPCMRDevice(): boolean {
    return (
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMX ||
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMR
    );
  }

  ngOnInit(): void {
    this.isVisibleInlineMessage =
      this.generalInfoForm.value.isUniversal || this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.CM1X;
    this.observeIsUniversal();
    this.observeDeviceType();
  }

  public selectProfileSetUp(event: CpmProfileTypeChange): void {
    const selectedProfiles: ProfileSelection = this.form.value.profiles.map((item: ProfileSelection) => ({
      ...item,
      selected: event.value === item.value ? !item.selected : item.selected
    }));

    this.form.patchValue({ profiles: selectedProfiles });
    this.selectionChanged.emit(event);
  }

  public onCloseInlineMessage(): void {
    this.isVisibleInlineMessage = false;
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  private observeIsUniversal(): void {
    this.generalInfoForm.controls.isUniversal.valueChanges
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(
        isUniversal =>
          (this.isVisibleInlineMessage =
            isUniversal || this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.CM1X)
      );
  }

  private observeDeviceType(): void {
    this.generalInfoForm.controls.deviceType.valueChanges
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(
        deviceType =>
          (this.isVisibleInlineMessage = deviceType === DEVICE_TYPES.CM1X || this.generalInfoForm.value.isUniversal)
      );
  }
}
