import { InputSwitchOnChangeEvent } from '@cnh/design-system/kit/components/inputswitch';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeneralInfoComponent } from './general-info.component';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { DEVICE_TYPES, PCM_DEVICE_PROFILES } from '@constants/profiles.constants';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('GeneralInfoComponent', () => {
  let component: GeneralInfoComponent;
  let fixture: ComponentFixture<GeneralInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GeneralInfoComponent],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralInfoComponent);
    component = fixture.componentInstance;
    component.generalInfoForm = new UntypedFormGroup({
      name: new UntypedFormControl(null),
      deviceType: new UntypedFormControl('CM1X'),
      isUniversal: new UntypedFormControl(true)
    });
    component.form = new UntypedFormGroup({
      assignmentEntities: new UntypedFormControl([]),
      profiles: new UntypedFormControl([PCM_DEVICE_PROFILES[0]])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onChangeUniversalConfiguration method', () => {
    it('Universal flag is true', () => {
      component.onChangeUniversalConfiguration({ checked: true } as InputSwitchOnChangeEvent);
      expect(component.form.value.assignmentEntities).toEqual([]);
    });

    it('Universal flag is false', () => {
      component.generalInfoForm.patchValue({ deviceType: 'PCM', isUniversal: false });
      component.onChangeUniversalConfiguration({ checked: false } as InputSwitchOnChangeEvent);
      expect(component.form.value.assignmentEntities).toEqual([]);
    });
  });

  it('should update device type', () => {
    component.generalInfoForm.patchValue({ deviceType: DEVICE_TYPES.PCMX, isUniversal: true });
    component.onChangeDeviceType({ value: DEVICE_TYPES.PCMX });
    expect(component.generalInfoForm.value.isUniversal).toBeTruthy();
  });
});
