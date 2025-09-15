import { ComponentFixture, TestBed } from '@angular/core/testing';
import createSpy = jasmine.createSpy;
import { DialogRef, DropdownModule, InputNumberModule } from '@cnh/design-system';
import { ReactiveFormsModule, UntypedFormArray, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MetricModalComponent } from './metric-modal.component';
import { DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DEVICE_TYPES } from '@constants/profiles.constants';

describe('MetricModalComponent', () => {
  let component: MetricModalComponent;
  let fixture: ComponentFixture<MetricModalComponent>;

  const mockDialog = {
    close: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, DropdownModule, InputNumberModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [MetricModalComponent],
      providers: [
        { provide: DialogRef, useValue: mockDialog },
        {
          provide: DIALOG_DATA,
          useValue: {
            parameterDisplayName: 'Test Parameter',
            parameterType: 'CAN',
            metrics: [],
            rowData: [{ Name: 'M1' }, { Name: 'M2' }],
            selectionMode: 'single',
            mode: 'add'
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MetricModalComponent);
    component = fixture.componentInstance;
    component.metricFormArray = new UntypedFormArray([
      new UntypedFormGroup({
        metricName: new UntypedFormControl('1'),
        name: new UntypedFormControl(''),
        function: new UntypedFormControl('last'),
        window: new UntypedFormControl(1),
        priority: new UntypedFormControl(1),
        parameterType: new UntypedFormControl('CAN'),
        parameterDisplayName: new UntypedFormControl('Test Parameter')
      })
    ]);
    component.data.deviceType = DEVICE_TYPES.PCMX;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add metric panel', () => {
    component.addMetricPanel();

    expect(component.metricFormArray.length).toBe(2);
  });

  it('should remove metric panel', () => {
    component.removeMetricPanel(0);
    expect(component.metricFormArray.length).toBe(0);
  });

  it('should add metric', () => {
    component.addMetric();
    expect(component.metricFormArray.value.length > 0).toBeTruthy();
  });

  it('should close dialog', () => {
    component.closeDialog();
    expect(mockDialog.close).toHaveBeenCalled();
  });

  it('should onInit', () => {
    component['data'].metrics = [{ function: 'Last', name: 'test', priority: 1, window: 100 }];
    component.ngOnInit();
    expect(component.metricFormArray.value.length > 0).toBeTruthy();
  });

  it('should initialize metricFormArray with default metric for PCM Family when no metrics are provided', () => {
    component['data'] = {
      deviceType: DEVICE_TYPES.PCMX,
      parameterFamilycode: 'PCM Family',
      metrics: [],
      parameterDisplayName: '',
      parameterType: '',
      mode: '',
      selectionMode: ''
    };

    component.ngOnInit();

    expect(component.metricFormArray.length).toBe(1);
    expect(component.metricFormArray.at(0).get('name')?.value).toBe('PCM Family');
    expect(component.metricFormArray.at(0).get('name')?.disabled).toBeTrue();
  });

  it('should initialize metricFormArray with provided metrics data', () => {
    component['data'] = {
      deviceType: DEVICE_TYPES.PCMR,
      metrics: [
        { function: 'last', priority: 1, window: 100, metricName: 'metric1' },
        { function: 'last', priority: 2, window: 200, metricName: 'metric2' }
      ],
      parameterDisplayName: '',
      parameterType: '',
      mode: '',
      selectionMode: ''
    };

    component.ngOnInit();

    expect(component.metricFormArray.length).toBe(2);
    expect(component.metricFormArray.at(0).value).toEqual({
      function: 'last',
      metricName: 'metric1',
      priority: 1,
      window: 100,
      name: null,
      parameterType: component.data.parameterType,
      parameterDisplayName: component.data.parameterDisplayName
    });
    expect(component.metricFormArray.at(1).value).toEqual({
      function: 'last',
      metricName: 'metric2',
      priority: 2,
      window: 200,
      name: null,
      parameterType: component.data.parameterType,
      parameterDisplayName: component.data.parameterDisplayName
    });
  });

  it('should mark all controls as dirty', () => {
    const control1 = new UntypedFormControl('');
    const control2 = new UntypedFormControl('');
    const control3 = new UntypedFormControl('');
    const formGroup1 = new UntypedFormGroup({ name: control1 });
    const formGroup2 = new UntypedFormGroup({ name: control2 });
    const formGroup3 = new UntypedFormGroup({ name: control3 });
    component.metricFormArray = new UntypedFormArray([formGroup1, formGroup2, formGroup3]);

    component.addMetric();

    expect(control1.dirty).toBeTruthy();
    expect(control2.dirty).toBeTruthy();
    expect(control3.dirty).toBeTruthy();
  });

  it('should add metric for PCMR where priority is empty', () => {
    component.data.deviceType = DEVICE_TYPES.PCMR;
    component.addMetric();
    expect(component.metricFormArray.value.priority).toEqual(undefined);
    expect(component.metricFormArray.value.length > 0).toBeTruthy();
  });
});
