import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputSwitchOnChangeEvent } from '@cnh/design-system/kit/components/inputswitch';
import { CanParameterFormComponent } from './can-parameter-form.component';
import createSpy = jasmine.createSpy;
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CheckboxChangeEvent } from '@interfaces/cell-renderer.interface';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { of } from 'rxjs';
import { ParametersService } from '../../../services/parameters.service';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { MessageService } from 'primeng/api';
import { DEVICE_TYPES } from '@constants/profiles.constants';

const parameter = {
  id: 1,
  name: 'test',
  enablePGNRequest: true,
  pgnRequestPeriodMs: 10,
  inputType: 'GPS_SPEED',
  canmsgid: '00FFFFFF',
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
  engineeredValues: [{ rawValue: 1, engineeredValue: 1 }]
} as any;

const params: any = {
  column: {
    getColId: createSpy().and.returnValue('label')
  },
  node: {
    data: { label: 't', value: 1 },
    setData: createSpy()
  },
  api: {
    forEachNode: createSpy(),
    applyTransaction: createSpy()
  }
};

const mockMessageService = {
  add: createSpy()
};

describe('CanParameterFormComponent', () => {
  let component: CanParameterFormComponent;
  let fixture: ComponentFixture<CanParameterFormComponent>;
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };
  const mockParametersService = {
    getFamilyCodes: createSpy().and.returnValue(of([]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CanParameterFormComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: ParametersService, useValue: mockParametersService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanParameterFormComponent);
    component = fixture.componentInstance;
    component.parameter = parameter;
    component.form = new UntypedFormGroup({
      name: new UntypedFormControl('test'),
      valueType: new UntypedFormControl('Numeric'),
      parameterType: new UntypedFormControl('CAN'),
      enablePGNRequest: new UntypedFormControl(true),
      pgnRequestPeriodMs: new UntypedFormControl(10),
      bitlen: new UntypedFormControl(8),
      offset: new UntypedFormControl(1),
      resolution: new UntypedFormControl(1),
      inputType: new UntypedFormControl('BATTERY_VOLTAGE'),
      startbit: new UntypedFormControl(0),
      canmsgid: new UntypedFormControl('00FFFFFF'),
      encodedValues: new UntypedFormControl({
        '1': 'test 1',
        '2': 'test 2',
        '3': 'test 3'
      }),
      displayUnitCodes: new UntypedFormControl({
        IMP: 'RPM',
        MET: 'RPM',
        ENG: 'RPM'
      }),
      engineeredValues: new UntypedFormControl([{ rawValue: 1, engineeredValue: 1 }])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should filter reportTypes when deviceType is not CM1X', () => {
    component.reportTypes = [
      { label: 'Type1', value: 'type1' },
      { label: 'Mavg', value: 'mavg' }
    ];
    component.deviceType = 'OTHER_DEVICE_TYPE';
    expect(component.reportTypes).toEqual([{ label: 'Type1', value: 'type1' }]);
  });
  it('updateNumericField method', () => {
    component.updateNumericField({ value: 2 }, 'offset');
    expect(component.form.value.offset).toBe(2);
  });

  describe('onChangePGNRequest method', () => {
    it('should disable control', () => {
      component.onChangePGNRequest({ checked: false } as CheckboxChangeEvent);
      expect(component.form.controls.pgnRequestPeriodMs.disabled).toBeTruthy();
    });

    it('should enable control', () => {
      component.onChangePGNRequest({ checked: true } as CheckboxChangeEvent);
      expect(component.form.controls.pgnRequestPeriodMs.enabled).toBeTruthy();
    });
  });

  describe('onChangeValueType method', () => {
    it('should reset form field', () => {
      component.onChangeValueType('Text');
      expect(component.form.value.encodedValues).toEqual({});
    });

    it('should update form field', () => {
      component.onChangeValueType('Numeric');
      expect(component.form.value.encodedValues).toEqual(parameter.encodedValues);
    });
  });

  describe('onReportTypeChange method', () => {
    beforeEach(() => {
      spyOn(component, 'addMinAndMaxSamples');
    });

    it('should call addMinAndMaxSamples when event.value is mavg', () => {
      component.onReportTypeChange({ value: 'mavg' });

      expect(component.addMinAndMaxSamples).toHaveBeenCalled();
    });

    it('should reset histValues when event.value is not histogram', () => {
      component.form.patchValue({ histValues: 'some value' });

      component.onReportTypeChange({ value: 'count' });

      expect(component.form.value.histValues).not.toBe('');
    });

    it('should not reset value and condition when event.value is count', () => {
      component.form.patchValue({ value: 10, condition: '' });

      component.onReportTypeChange({ value: 'count' });

      expect(component.form.value.value).not.toBe(0);
    });

    it('should not reset histValues when event.value is histogram', () => {
      component.form.patchValue({ histValues: '' });

      component.onReportTypeChange({ value: 'histogram' });
      expect(component.form.value.histValues).not.toBe('');
    });
  });

  it('should call NumericTypeChange when event.value is num', () => {
    component.onNumericTypeChange({ value: 'num' });

    expect(component.form.value.valueType).toBe('Numeric');
  });

  describe('updateGridData method', () => {
    it('should return false, if event is falsy', () => {
      params.event = undefined;
      expect(component.updateGridData(params, 'encodedValues')).toBeFalsy();
    });

    it('should update form', () => {
      params.event = {
        target: {
          value: 't'
        }
      };
      component.encodedValuesGridConfig.onCellKeyDown!(params);
      expect(params.api.forEachNode).toHaveBeenCalled();
    });

    it('should update engineered values', () => {
      const spy = spyOn(component.form, 'patchValue');
      params.event = {
        target: {
          value: 1
        }
      };
      component.engineeredValuesGridConfig.onCellKeyDown!(params);
      expect(spy).toHaveBeenCalled();
    });

    it('should update histValues values', () => {
      const spy = spyOn(component.form, 'patchValue');
      params.event = {
        target: {
          value: 1
        }
      };
      component.histValuesGridConfig.onCellKeyDown!(params);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateUnitCodes method', () => {
    it('should update unit codes', () => {
      component.updateUnitCodes({ target: { value: 'test' } } as any, 'MET');
      expect(component['displayUnitCodes']['MET']).toBe('test');
    });

    it('should clear field', () => {
      component.updateUnitCodes({ target: { value: '' } } as any, 'MET');
      expect(component['displayUnitCodes']['MET']).toBeFalsy();
    });
  });

  it('validateForm method should validate grids', () => {
    const gridApi = {
      setDefaultColDef: createSpy(),
      forEachNode: createSpy(),
      setRowData: createSpy()
    } as any;
    component['encodedValuesGridApi'] = gridApi;
    component['engineeredValuesGridApi'] = gridApi;
    component.validateForm();
    expect(component.form.controls.encodedValues.invalid).toBeFalsy();
  });

  describe('isCellEmpty method', () => {
    it('if label is falsy', () => {
      const param = {
        data: { label: '', value: null },
        value: null
      };
      expect(component['isCellEmpty'](param as ICellRendererParams)).toBeFalsy();
    });

    it('if value is falsy', () => {
      const param = {
        data: { label: 'test', value: null },
        value: 'test'
      };
      expect(component['isCellEmpty'](param as ICellRendererParams)).toBeFalsy();
    });
  });

  it('should remove row on command', () => {
    (<ColDef>component.encodedValuesGridConfig.columnDefs![2]).cellRendererParams.actions[0].command({ params });
    expect(params.api.applyTransaction).toHaveBeenCalled();
  });

  it('should remove row on command', () => {
    (<ColDef>component.engineeredValuesGridConfig.columnDefs![2]).cellRendererParams.actions[0].command({ params });
    expect(params.api.applyTransaction).toHaveBeenCalled();
  });

  it('searchFamilyCodes should search family code option', () => {
    component.familyCodes = ['test'];
    component.searchFamilyCodes({ query: 'test' });
    expect(component.filteredFamilyCodes).toEqual(['test']);
  });

  it('should add row on command', () => {
    component.encodedValuesGridConfig.statusBar!.statusPanels[0].statusPanelParams.button.command({ params });
    expect(params.api.applyTransaction).toHaveBeenCalled();
  });

  it('should get parameter', () => {
    expect(component.parameter).toBe(parameter);
  });

  describe('onChangeComplexIO method', () => {
    it('should enable Input Type field', () => {
      component.onChangeComplexIO({ checked: true } as InputSwitchOnChangeEvent);
      expect(component.form.controls.inputType.enabled).toBeTruthy();
    });

    it('should disable Input Type field', () => {
      component.onChangeComplexIO({ checked: false } as InputSwitchOnChangeEvent);
      expect(component.form.controls.inputType.disabled).toBeTruthy();
    });

    it('should update startBitRange', () => {
      component.form.patchValue({ inputType: 'RAW_FREQUENCY', complexIo: true });
      component.deviceType = 'CM1X';
      fixture.detectChanges();
      component.onChangeComplexIO({ checked: true } as InputSwitchOnChangeEvent);
      expect(component.startBitRange).toEqual({ min: 0, max: null });
    });
    it('should add minSamples control to the form', () => {
      component.form.removeControl('minSamples');
      expect(component.form.get('minSamples')).toBeNull();

      component.addMinAndMaxSamples();

      expect(component.form.get('minSamples')).toBeTruthy();
      jasmine.objectContaining({
        required: true,
        min: 1
      });
    });
    it('onReportTypeChange method', () => {
      component.reportTypes = [
        { label: 'Type1', value: 'type1' },
        { label: 'Mavg', value: 'mavg' }
      ];

      const event = { value: 'mavg' };
      spyOn(component, 'addMinAndMaxSamples');
      component.onReportTypeChange(event);
      expect(component.addMinAndMaxSamples).toHaveBeenCalledTimes(1);
    });
  });
  it('should apply validators correctly for DEVICE_TYPES.PCMX', () => {
    component.deviceType = DEVICE_TYPES.PCMX;
    spyOn(component as any, 'addValidatorsToControl').and.callThrough();

    (component as any).updateFormValidations();

    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('name', jasmine.any(Function));
    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('samplingPeriod', jasmine.any(Function));
    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('bitlen', jasmine.any(Function));
    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('parameterGroup', jasmine.any(Function));
    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('displayName', Validators.required);

    expect(component.startBitRange).toEqual({ min: 0, max: null });
    expect(component.form.controls.startbit.validator).toBeTruthy();
  });
  it('should apply validators correctly for DEVICE_TYPES.PCMR', () => {
    component.deviceType = DEVICE_TYPES.PCMR;
    spyOn(component as any, 'addValidatorsToControl').and.callThrough();
    spyOn(component.form.controls.startbit, 'setValidators').and.callThrough();

    (component as any).updateFormValidations();

    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('canmsgid', jasmine.any(Function));
    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('name', jasmine.any(Function));
    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('bitlen', jasmine.any(Function)); // min validator
    expect((component as any).addValidatorsToControl).toHaveBeenCalledWith('bitlen', jasmine.any(Function)); // max validator

    expect(component.startBitRange).toEqual({ min: 0, max: 14280 });

    expect(component.form.controls.startbit.setValidators).toHaveBeenCalledWith(Validators.required);
  });
});
