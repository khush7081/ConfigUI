import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComplexParameterFormComponent } from './complex-parameter-form.component';
import createSpy = jasmine.createSpy;
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { of } from 'rxjs';
import { ParametersService } from '../../../services/parameters.service';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DEVICE_TYPES } from '@constants/profiles.constants';

const mockMessageService = {
  add: createSpy()
};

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
  },
  operandA: {
    id: 1,
    name: 'TEST'
  },
  operandB: {
    id: 2,
    name: 'TEST 2'
  }
} as any;

describe('ComplexParameterFormComponent', () => {
  let component: ComplexParameterFormComponent;
  let fixture: ComponentFixture<ComplexParameterFormComponent>;
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };
  const mockParametersService = {
    getFamilyCodes: createSpy().and.returnValue(of([]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ComplexParameterFormComponent],
      providers: [
        { provide: ParametersService, useValue: mockParametersService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ComplexParameterFormComponent);
    component = fixture.componentInstance;
    component.canParameters = [parameter];
    component.signalParameters = [parameter];
    component.parameter = parameter;
    component.form = new UntypedFormGroup({
      encodedValues: new UntypedFormControl({}),
      displayUnitCodes: new UntypedFormControl({})
    });
    fixture.detectChanges();
    component = fixture.componentInstance;
    component.ngOnInit();
  });

  it('should remove reportType control if isPCMXOrPCMR is true', () => {
    spyOnProperty(component, 'isPCMXOrPCMR', 'get').and.returnValue(true);
    component.ngOnInit();
    expect(component.form.get('reportType')).toBeNull();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get parameter', () => {
    expect(component.parameter).toBe(parameter);
  });

  it('should remove parameter name from the list', () => {
    component.onChangeOperandValue({ value: parameter }, 'operandB');
    expect(component.operandOptions.operandB[0].items).toEqual([]);
  });

  it('should set parameter', () => {
    component.parameter = null;
    expect(component.parameter).toBe(parameter);
  });

  it('should remove reportType control if deviceType is PCMX', () => {
    component.deviceType = 'PCMX';
    component.ngOnInit();
    expect(component.form.get('reportType')).toBeNull();
  });
  it('should handle null parameter input gracefully', () => {
    component.parameter = null;
    fixture.detectChanges();
    expect(component.form.value.operandA).toBeFalsy();
  });

  it('should handle null parameter input gracefully', () => {
    component.parameter = null;
    fixture.detectChanges();
    expect(component.form.value.encodedValues).toEqual({});
    expect(component.form.value.displayUnitCodes).toEqual({});
  });

  describe('atLeastOneTriggerChecked', () => {
    it('should return error when both triggers are not checked', () => {
      const group = new UntypedFormGroup({
        triggerA: new UntypedFormControl(false),
        triggerB: new UntypedFormControl(false)
      });
      const validatorFn = component.atLeastOneTriggerChecked();
      const result = validatorFn(group);

      expect(result).toEqual({ atLeastOneTriggerChecked: true });
    });

    it('should return null when triggerA is checked', () => {
      const group = new UntypedFormGroup({
        triggerA: new UntypedFormControl(true),
        triggerB: new UntypedFormControl(false)
      });

      const validatorFn = component.atLeastOneTriggerChecked();
      const result = validatorFn(group);

      expect(result).toBeNull();
    });

    it('should return null when triggerB is checked', () => {
      const group = new UntypedFormGroup({
        triggerA: new UntypedFormControl(false),
        triggerB: new UntypedFormControl(true)
      });
      const validatorFn = component.atLeastOneTriggerChecked();
      const result = validatorFn(group);
      expect(result).toBeNull();
    });

    it('should return null when both triggers are checked', () => {
      const group = new UntypedFormGroup({
        triggerA: new UntypedFormControl(true),
        triggerB: new UntypedFormControl(true)
      });

      const validatorFn = component.atLeastOneTriggerChecked();
      const result = validatorFn(group);

      expect(result).toBeNull();
    });

    it('should fail validation if no triggers are checked', () => {
      const result = component.atLeastOneTriggerChecked()(
        new UntypedFormGroup({
          triggerA: new UntypedFormControl(false),
          triggerB: new UntypedFormControl(false)
        })
      );
      expect(result).toEqual({ atLeastOneTriggerChecked: true });
    });
  });
  it('should update form validations for deviceType PCMR', () => {
    component.deviceType = DEVICE_TYPES.PCMR;
    component.form = new UntypedFormGroup({
      name: new UntypedFormControl(),
      parameterGroup: new UntypedFormControl(),
      familyCode: new UntypedFormControl(),
      payloadpath: new UntypedFormControl(),
      samplingFrequency: new UntypedFormControl()
    });

    (component as any).updateFormValidations();

    expect(component.form.get('name')?.hasValidator(Validators.pattern('^[a-zA-Z0-9_]+$'))).toBeFalse();
    expect(component.form.get('payloadpath')?.hasValidator(Validators.required)).toBeFalse();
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
    expect(component.form.get('payloadpath')?.hasValidator(Validators.required)).toBeFalse();
    expect(component.form.get('displayName')?.hasValidator(Validators.required)).toBeFalse();
    expect(component.form.get('samplingFrequency')?.hasValidator(Validators.min(0))).toBeFalse();
    expect(component.form.get('samplingFrequency')?.hasValidator(Validators.max(20))).toBeFalse();
  });
});
