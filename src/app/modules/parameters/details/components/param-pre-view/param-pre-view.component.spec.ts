import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParamPreViewComponent } from './param-pre-view.component';
import { Parameter } from '../../../services/parameters.models';
import { DEVICE_TYPES } from '@constants/profiles.constants';

describe('ParamPreViewComponent', () => {
  let component: ParamPreViewComponent;
  let fixture: ComponentFixture<ParamPreViewComponent>;
  const mockParameter: Parameter = {
    displayUnitCodes: { test: 'test' },
    parameter: 'test',
    samplingFrequency: 0,
    id: 1,
    domain: 'AG',
    profile: 'CP',
    confidential: false,
    signed: false,
    deleted: false,
    offset: 0.5,
    resolution: 3.2,
    valueType: 'Numeric',
    parameterType: 'CAN',
    familyCode: 'ENGINE_HOURS',
    reportType: 'last',
    unit: 'H',
    unitCode: 'H',
    encodedValues: { key: 'value' },
    visibility: 'ALWAYS',
    min: 0,
    max: 10000,
    minSamples: 1,
    maxSamples: 100,
    samplingPeriod: 1000,
    name: 'Eng_Hrs',
    displayName: 'Engine Hours',
    userVisible: true,
    line: 0,
    canmsgid: '0x14FEE517'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParamPreViewComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ParamPreViewComponent);
    component = fixture.componentInstance;
    component.parameter = mockParameter;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle empty encodedValues and displayUnitCodes', () => {
    const mockParam = {
      ...mockParameter,
      encodedValues: undefined,
      displayUnitCodes: undefined
    };

    component.parameter = mockParam;

    expect(component.isShowMoreBtnVisible).toBeFalse();
    expect(component.parameter.encodedValues).toEqual([]);
    expect(component.parameter.displayUnitCodes).toEqual([]);
    expect(component.parameter.reportType).toBe('Last');
    expect(component.parameter.visibility).toBe('Always');
  });

  it('should return true for isCM1X when deviceType is CM1X', () => {
    component.deviceType = DEVICE_TYPES.CM1X;
    expect(component.isCM1X).toBeTrue();
  });

  it('should return true for isPCMXOrPCMR when deviceType is PCMX or PCMR', () => {
    component.deviceType = DEVICE_TYPES.PCMX;
    expect(component.isPCMXOrPCMR).toBeTrue();

    component.deviceType = DEVICE_TYPES.PCMR;
    expect(component.isPCMXOrPCMR).toBeTrue();
  });
});
