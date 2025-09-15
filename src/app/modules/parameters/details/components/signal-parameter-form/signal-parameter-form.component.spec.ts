import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignalParameterFormComponent } from './signal-parameter-form.component';
import createSpy = jasmine.createSpy;
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { of } from 'rxjs';
import { ParametersService } from '../../../services/parameters.service';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DATA_TYPES, DEVICE_TYPES } from '@constants/profiles.constants';

const parameter = {
  id: 1,
  name: 'test',
  enablePGNRequest: true,
  pgnRequestPeriodMs: 10,
  inputType: 'GPS_SPEED',
  encodedValues: {
    '1': 'test 1',
    '2': 'test 2',
    '3': 'test 3'
  },
  displayUnitCodes: {
    IMP: 'RPM',
    MET: 'RPM',
    ENG: 'RPM'
  }
} as any;

const mockMessageService = {
  add: createSpy()
};

describe('SignalParameterFormComponent', () => {
  let component: SignalParameterFormComponent;
  let fixture: ComponentFixture<SignalParameterFormComponent>;
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };
  const mockParametersService = {
    getFamilyCodes: createSpy().and.returnValue(of([]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [SignalParameterFormComponent],
      providers: [
        { provide: ParametersService, useValue: mockParametersService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SignalParameterFormComponent);
    component = fixture.componentInstance;
    component.parameter = parameter;
    component.form = new UntypedFormGroup({
      encodedValues: new UntypedFormControl({}),
      displayUnitCodes: new UntypedFormControl({})
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get parameter', () => {
    expect(component.parameter).toBe(parameter);
  });

  it('should set parameter', () => {
    component.parameter = null;
    expect(component.parameter).toBe(parameter);
  });
  it('should not add a type control when deviceType is not PCMX or PCMRT', () => {
    component.deviceType = 'CM1X';
    expect(component.form.contains('type')).toBeFalse();
  });
  it('should update form validations for deviceType PCMR', () => {
    component.deviceType = DEVICE_TYPES.PCMR;
    component.form = new UntypedFormGroup({
      name: new UntypedFormControl(),
      parameterGroup: new UntypedFormControl(),
      familyCode: new UntypedFormControl(),
      payloadpath: new UntypedFormControl(),
      samplingFrequency: new UntypedFormControl(),
      parameter: new UntypedFormControl()
    });

    (component as any).updateFormValidations();

    expect(component.form.get('name')?.hasValidator(Validators.pattern('^[a-zA-Z0-9_]+$'))).toBeFalse();
    expect(component.form.get('parameter')?.hasValidator(Validators.required)).toBeTrue();
    expect(component.form.get('samplingFrequency')?.hasValidator(Validators.min(0))).toBeFalse();
    expect(component.form.get('samplingFrequency')?.hasValidator(Validators.max(20))).toBeFalse();
  });

  it('should update form validations for deviceType PCMX', () => {
    component.deviceType = DEVICE_TYPES.PCMX;
    component.form = new UntypedFormGroup({
      name: new UntypedFormControl(),
      parameterGroup: new UntypedFormControl(),
      familyCode: new UntypedFormControl(),
      payloadpath: new UntypedFormControl(),
      displayName: new UntypedFormControl(),
      samplingFrequency: new UntypedFormControl()
    });

    (component as any).updateFormValidations();

    expect(component.form.get('name')?.hasValidator(Validators.pattern('^[a-zA-Z0-9_/]+$'))).toBeFalse();
    expect(component.form.get('parameterGroup')?.hasValidator(Validators.pattern('^[a-zA-Z0-9_/]+$'))).toBeFalse();
    expect(component.form.get('payloadpath')?.hasValidator(Validators.required)).toBeTrue();
    expect(component.form.get('displayName')?.hasValidator(Validators.required)).toBeTrue();
    expect(component.form.get('samplingFrequency')?.hasValidator(Validators.min(0))).toBeFalse();
    expect(component.form.get('samplingFrequency')?.hasValidator(Validators.max(20))).toBeFalse();
  });
  it('should add "type" control with string when valueType changes to "Text"', () => {
    spyOnProperty(component, 'isPCMXOrPCMRDevice', 'get').and.returnValue(true);

    component.form = new UntypedFormGroup({
      valueType: new UntypedFormControl(null)
    });
    fixture.detectChanges();
    component.ngOnInit();
    const valueTypeControl = component.form.get('valueType');
    valueTypeControl?.setValue('Text');
    const typeControl = component.form.get('type');
    expect(typeControl).toBeTruthy();
    expect(typeControl?.value).toBe(DATA_TYPES.string);
    expect(typeControl?.hasValidator(Validators.required)).toBeTrue();
  });

  it('should add "type" control with int32 when valueType changes to "Numeric"', () => {
    spyOnProperty(component, 'isPCMXOrPCMRDevice', 'get').and.returnValue(true);

    component.form = new UntypedFormGroup({
      valueType: new UntypedFormControl(null)
    });
    fixture.detectChanges();
    component.ngOnInit();

    const valueTypeControl = component.form.get('valueType');
    valueTypeControl?.setValue('Numeric');

    const typeControl = component.form.get('type');
    expect(typeControl).toBeTruthy();
    expect(typeControl?.value).toBe(DATA_TYPES.int32);
    expect(typeControl?.hasValidator(Validators.required)).toBeTrue();
  });

  it('should remove "type" control when isPCMXOrPCMRDevice is false', () => {
    spyOnProperty(component, 'isPCMXOrPCMRDevice', 'get').and.returnValue(false); // Mock getter to return false
    fixture.detectChanges();

    component.ngOnInit();
    expect(component.form.get('type')).toBeNull();
  });
});
