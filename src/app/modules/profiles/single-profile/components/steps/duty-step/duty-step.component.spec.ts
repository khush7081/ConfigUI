import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DutyStepComponent } from './duty-step.component';
import createSpy = jasmine.createSpy;
import { ChangeDetectorRef, Injector, NO_ERRORS_SCHEMA } from '@angular/core';
import { MessageService } from '@cnh/design-system/api';
import { ChnPanelMenuModule } from '@cnh/design-system/kit/components/panel-menu';
import { DeleteMessageData } from '@interfaces/general.interface';
import { ColDef, ValueFormatterFunc } from 'ag-grid-community';
import { DUTIES } from '@constants/profiles.constants';
import { CnhDialog } from '@cnh/design-system';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';

describe('DutyStepComponent', () => {
  let component: DutyStepComponent;
  let fixture: ComponentFixture<DutyStepComponent>;

  const mockMessageService = {
    add: createSpy()
  };

  const routerMock = {
    navigate: createSpy()
  };

  const routeMock = {
    snapshot: {
      queryParams: {
        duty: 'off'
      }
    },
    queryParams: of({ duty: 'key-on' })
  };

  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of([{ id: 1, name: 'Test' }])
    }),
    closeAll: createSpy()
  };

  const gridParams = {
    api: {
      applyTransaction: createSpy(),
      sizeColumnsToFit: createSpy(),
      forEachNode: createSpy()
    },
    rowIndex: 1,
    node: {
      data: {
        source: 'can',
        id: 1,
        parameter: { id: 1, name: 'test' }
      }
    },
    data: {
      source: 'can',
      id: 1,
      parameter: { id: 1, name: 'test' }
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DutyStepComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: CnhDialog, useValue: mockDialog }
      ],
      imports: [ChnPanelMenuModule, CnhDialogModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DutyStepComponent);
    component = fixture.componentInstance;

    spyOn(TestBed.get(Injector), 'get').and.returnValue({
      readonlyMode: false,
      form: new UntypedFormGroup({
        duties: new UntypedFormControl({}),
        longIdleThresholdSec: new UntypedFormControl(null),
        canParameters: new UntypedFormControl([]),
        signalParameters: new UntypedFormControl([]),
        complexParameters: new UntypedFormControl([])
      }),
      generalInfoForm: new UntypedFormGroup({
        deviceType: new UntypedFormControl('PCM')
      })
    });

    component.dutyForm = new UntypedFormGroup({
      id: new UntypedFormControl(null, [Validators.required]),
      source: new UntypedFormControl('can', [Validators.required]),
      condition: new UntypedFormControl(null, [Validators.required]),
      value: new UntypedFormControl(null, [Validators.required])
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add duty', () => {
    component['editedDutyIndex'] = 1;
    component.selectedOption = DUTIES[2];
    component.form.value.duties['KEY_ON'] = [];
    component.dutyForm.patchValue({
      id: 1234,
      source: 'can',
      condition: 'gt',
      value: 1
    });
    fixture.detectChanges();
    component.addDuty();
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should update duty option badge count', () => {
    component['editedDutyIndex'] = 1;
    component.selectedOption = DUTIES[2];
    component.form.value.duties['KEY_ON'] = [];
    component.dutyForm.patchValue({
      id: 1234,
      source: 'can',
      condition: 'gt',
      value: 1
    });
    fixture.detectChanges();
    component.addDuty();
    expect(component.dutyOptions[1].badgeCount === 2).toBeTrue();
  });

  it('updateNumericField method', () => {
    component.updateNumericField({ value: 2 }, 'value');
    expect(component.dutyForm.value.value).toBe(2);
  });

  it('updateLongIdleThresholdSec method', () => {
    component.updateLongIdleThresholdSec({ value: 2 });
    expect(component.form.value.longIdleThresholdSec).toBe(2);
  });

  it('should undo deletion', () => {
    component.form.value.duties['KEY_ON'] = [];
    component.selectedOption = {
      label: 'Key ON',
      value: 'KEY_ON'
    };
    const deletedItem = { parameter: { id: 1 } };
    const messages = [{ data: { deletedItem } }];
    component.undoDeletion(
      <any>{ messages, cd: { detectChanges: createSpy() } },
      <DeleteMessageData<any>>{ deletedItem }
    );
    expect(component.form.value.duties['KEY_ON'].length).toBe(1);
  });

  it('should format parameter type', () => {
    expect(
      (<ValueFormatterFunc>(<ColDef>component.gridOptions.columnDefs![0]).valueFormatter)({ value: 'can' } as any)
    ).toBe('CAN Parameter');
  });

  it('should format parameter name', () => {
    expect(
      (<ValueFormatterFunc>(<ColDef>component.gridOptions.columnDefs![1]).valueFormatter)({
        value: 1234,
        data: {
          source: 'can'
        }
      } as any)
    ).toBe('—');
  });

  it('should format condition', () => {
    expect(
      (<ValueFormatterFunc>(<ColDef>component.gridOptions.columnDefs![2]).valueFormatter)({ value: 'eq' } as any)
    ).toBe('=');
  });

  it('should hide column', () => {
    const event = {
      columnApi: {
        setColumnVisible: createSpy()
      },
      api: {
        sizeColumnsToFit: createSpy()
      }
    } as any;
    component.gridOptions.onGridReady!(event);
    expect(event.columnApi.setColumnVisible).toHaveBeenCalled();
  });

  it('should edit duty', () => {
    (<ColDef>component.gridOptions.columnDefs![4]).cellRendererParams.actions[0].command({
      params: gridParams
    });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should delete duty', () => {
    component.form.patchValue({ canParameters: [{ name: 'test', canId: 1 }] });
    (<ColDef>component.gridOptions.columnDefs![4]).cellRendererParams.actions[1].command({
      params: gridParams
    });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('showRemoveMessage should show message', () => {
    component.form.patchValue({ canParameters: [{ canId: 2 }] });
    component.form.patchValue({ signalParameters: [{ canId: 3 }] });
    component.form.patchValue({ complexParameters: [{ canId: 5 }] });
    fixture.detectChanges();
    component['showRemoveMessage']({ deletedItem: { id: 2 } } as any);
    expect(mockMessageService.add).toHaveBeenCalled();
  });
});
