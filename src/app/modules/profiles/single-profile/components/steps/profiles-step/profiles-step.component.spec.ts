import {
  CpmProfileTypeChange,
  ProfileTypeComponent
} from './../../../../../../shared/ui/profile-type/profile-type.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfilesStepComponent } from './profiles-step.component';
import { RouterTestingModule } from '@angular/router/testing';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { PCM_DEVICE_PROFILES } from '@constants/profiles.constants';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ProfilesStepComponent', () => {
  let component: ProfilesStepComponent;
  let fixture: ComponentFixture<ProfilesStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProfilesStepComponent, ProfileTypeComponent],
      imports: [RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfilesStepComponent);
    component = fixture.componentInstance;
    component.form = new UntypedFormGroup({
      profiles: new UntypedFormControl(PCM_DEVICE_PROFILES)
    });
    component.generalInfoForm = new UntypedFormGroup({
      isUniversal: new UntypedFormControl(false),
      deviceType: new UntypedFormControl('CM1X')
    });
    component.isVisibleInlineMessage = true;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set message text', () => {
    component.generalInfoForm.patchValue({ isUniversal: false });

    expect(component.inlineMessage).toBe(
      'All available profiles are mandatory for the CM1X configuration, therefore selected automatically. You cannot deselect them.'
    );
  });

  it('should select duty profile', () => {
    component.selectProfileSetUp({ value: 'duty' } as CpmProfileTypeChange);
    expect(component.form.value.profiles[1].selected).toBeTruthy();
  });

  it('should observe control changes', () => {
    component.ngOnInit();
    component.generalInfoForm.patchValue({ isUniversal: true });
    expect(component.isVisibleInlineMessage).toBeTruthy();
  });

  it('should observe deviceType control changes', () => {
    component.ngOnInit();
    component.generalInfoForm.patchValue({ deviceType: 'CM1X' });
    expect(component.isVisibleInlineMessage).toBeTruthy();
  });

  it('on onCloseInlineMessage', () => {
    component.onCloseInlineMessage();
    expect(component.isVisibleInlineMessage).toBeFalse();
  });
});
