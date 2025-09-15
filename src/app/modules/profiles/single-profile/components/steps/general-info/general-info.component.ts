import { Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { InputSwitchOnChangeEvent } from '@cnh/design-system/kit/components/inputswitch';
import { ProfileSelection } from 'src/app/modules/profiles/services/profiles.model';
import { InputOption } from '@interfaces/general.interface';
import { getProfileBasedOnDeviceType } from '../../../../profiles-utils/profiles-utils';

@Component({
  selector: 'cpm-general-info',
  templateUrl: './general-info.component.html',
  styleUrls: ['./general-info.component.scss']
})
export class GeneralInfoComponent {
  @Input() generalInfoForm!: UntypedFormGroup;
  @Input() form!: UntypedFormGroup;
  @Input() deviceTypes!: InputOption[];
  @Input() faultCatalogList!: string[];

  get isPCMXOrPCMRDevice(): boolean {
    return (
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMX ||
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMR
    );
  }

  public onChangeUniversalConfiguration({ checked }: InputSwitchOnChangeEvent): void {
    this.updateProfilesForm();
    this.updateUniversalConfigurationForm(checked);
  }

  public onChangeDeviceType({ value }: { value: string }): void {
    this.updateProfilesForm();

    if (this.generalInfoForm.value.isUniversal) {
      let isPCMXOrPCMR = value !== DEVICE_TYPES.PCMX && value !== DEVICE_TYPES.PCMR;
      this.updateUniversalConfigurationForm(isPCMXOrPCMR);
    }
  }

  private updateUniversalConfigurationForm(isUniversal: boolean): void {
    this.form.patchValue({
      profiles: isUniversal
        ? [...this.form.value.profiles].map((item: ProfileSelection) => {
            if (
              (this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMF ||
                this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCM) &&
              item.profileTypes?.[0] === 'DUTY'
            ) {
              return item; // Do not change 'disabled' property
            }

            return {
              ...item,
              selected: true,
              disabled: true
            };
          })
        : [...this.form.value.profiles],
      assignmentEntities: []
    });
  }

  private updateProfilesForm(): void {
    const profiles = getProfileBasedOnDeviceType(this.generalInfoForm.getRawValue().deviceType);
    this.form.patchValue({ profiles });
  }
}
