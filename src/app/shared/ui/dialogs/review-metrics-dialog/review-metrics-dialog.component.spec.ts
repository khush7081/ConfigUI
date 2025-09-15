import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewMetricsDialogComponent } from './review-metrics-dialog.component';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import createSpy = jasmine.createSpy;
import { DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DialogRef } from '@cnh/design-system';
import { ColDef, ValueGetterFunc, ValueGetterParams } from 'ag-grid-community';
import { IconsRegistry } from '@cnh/design-system/icons';
import { DEVICE_TYPES } from '@constants/profiles.constants';

describe('ReviewMetrics', () => {
  let component: ReviewMetricsDialogComponent;
  let fixture: ComponentFixture<ReviewMetricsDialogComponent>;

  const mockData = {
    rowData: [
      {
        Name: 'Metric 1',
        Function: 'Func A',
        Priority: 1,
        Window: 10000,
        Resource: 'Res A',
        Extra: { Category: 'Cat A', metricName: 'Metric A' }
      }
    ],
    deviceType: DEVICE_TYPES.PCMX
  };

  let mockDialogRef: any;
  const rowData = { data: { Name: 'test' } };
  beforeEach(async () => {
    mockDialogRef = { close: createSpy() };

    await TestBed.configureTestingModule({
      declarations: [ReviewMetricsDialogComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        ChangeDetectorRef,
        { provide: IconsRegistry, useValue: { registry: [], getIcon: createSpy() } },

        { provide: DIALOG_DATA, useValue: mockData },
        { provide: DialogRef, useValue: mockDialogRef }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewMetricsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close dialog', () => {
    component.data.deviceType = DEVICE_TYPES.PCMR;
    (<ColDef>component.gridConfig.columnDefs![1]).cellRendererParams(rowData).command({});
    expect(mockDialogRef.close).toHaveBeenCalled();
  });

  it('should detect changes when ChangeDetectorRef is triggered', () => {
    component.data.deviceType = DEVICE_TYPES.PCMR;
    fixture.detectChanges();
    expect(component.data.deviceType).toBe(DEVICE_TYPES.PCMR);
  });

  it('should close the dialog when goToMetric is called', () => {
    spyOn(component as any, 'goToMetric').and.callThrough();
    const colDef = component.gridConfig.columnDefs![1] as ColDef;
    if (colDef.cellRendererParams) {
      colDef.cellRendererParams({ data: mockData.rowData[0] }).command();
    }
    expect(component['goToMetric']).toHaveBeenCalledWith(mockData.rowData[0]);
    expect(mockDialogRef.close).toHaveBeenCalledWith(mockData.rowData[0]);
  });

  it('should properly initialize gridConfig', () => {
    expect(component.gridConfig).toBeDefined();
    expect(component.gridConfig.columnDefs?.length).toBeGreaterThan(0);
  });

  it('should use correct valueGetter for Function column based on deviceType', () => {
    const colDef = component.gridConfig.columnDefs!.find(
      (col): col is ColDef => 'valueGetter' in col && col.field === 'Function'
    );
    expect(colDef).toBeDefined();

    const paramsPCM: ValueGetterParams<any> = {
      data: mockData.rowData[0],
      getValue: () => '',
      node: {} as any,
      column: {} as any,
      colDef: {} as any,
      api: {} as any,
      columnApi: {} as any,
      context: {}
    };

    mockData.deviceType = DEVICE_TYPES.PCMX;
    expect((colDef!.valueGetter as ValueGetterFunc<any>)!(paramsPCM)).toBe('Func A');
  });

  it('should use correct valueGetter for Window column based on deviceType', () => {
    const colDef = component.gridConfig.columnDefs!.find(
      (col): col is ColDef => 'valueGetter' in col && col.field === 'Window'
    );
    expect(colDef).toBeDefined();

    const paramsPCM: ValueGetterParams<any> = {
      data: mockData.rowData[0],
      getValue: () => '',
      node: {} as any,
      column: {} as any,
      colDef: {} as any,
      api: {} as any,
      columnApi: {} as any,
      context: {}
    };

    mockData.deviceType = DEVICE_TYPES.PCMX;
    expect((colDef!.valueGetter as ValueGetterFunc<any>)!(paramsPCM)).toBe(10);
  });

  it('should use correct valueGetter for Resource column based on deviceType', () => {
    const colDef = component.gridConfig.columnDefs!.find(
      (col): col is ColDef => 'valueGetter' in col && col.field === 'Resource'
    );
    expect(colDef).toBeDefined();

    const paramsPCM: ValueGetterParams<any> = {
      data: mockData.rowData[0],
      getValue: () => '',
      node: {} as any,
      column: {} as any,
      colDef: {} as any,
      api: {} as any,
      columnApi: {} as any,
      context: {}
    };

    mockData.deviceType = DEVICE_TYPES.PCMX;
    expect((colDef!.valueGetter as ValueGetterFunc<any>)!(paramsPCM)).toBe('Res A');
  });
});
