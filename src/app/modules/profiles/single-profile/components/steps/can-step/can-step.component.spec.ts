import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, Injector } from '@angular/core';
import { of } from 'rxjs';
import { ColDef, ICellRendererParams, RowNode } from 'ag-grid-community';
import { MessageService } from '@cnh/design-system/api';
import { ParametersService } from '../../../../../parameters/services/parameters.service';
import { CanStepComponent } from './can-step.component';
import { DeleteMessageData } from '@interfaces/general.interface';
import { Parameter } from '../../../../../parameters/services/parameters.models';
import createSpy = jasmine.createSpy;
import { ActivatedRoute, Router } from '@angular/router';
import { SharedDataService } from '../../../../../../shared/services/shared-data/shared-data.service';
import { CnhDialog, DialogRef } from '@cnh/design-system';
import { CnhDialogModule, CnhDialogSize } from '@cnh/design-system/kit/components/dialog';
import { TabsEvent } from '@interfaces/tabs.interface';
import { DEVICE_TYPES, PCM_DEVICE_PROFILES } from '@constants/profiles.constants';
import { Artifact } from 'src/app/modules/profiles/services/profiles.model';

describe('CanStepComponent', () => {
  let component: CanStepComponent;
  let fixture: ComponentFixture<CanStepComponent>;
  const mockMessageService = {
    add: createSpy(),
    clear: createSpy()
  };
  const mockParametersService = {
    getParameters: createSpy().and.returnValue(of([])),
    createParameter: createSpy().and.returnValue(of({ id: 1, canId: 2 })),
    updateParameter: createSpy().and.returnValue(of({ id: 1, canId: 2 })),
    generateParameters: createSpy().and.returnValue(of({ parameters: [{ id: 1, canId: 2 }] })),
    deleteProfileParameterById: createSpy().and.returnValue(of([]))
  };
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };
  const routeMock = {
    snapshot: {
      params: {
        id: 2,
        version: 2,
        profile: 'all'
      }
    }
  };
  const routerMock = {
    url: '/profiles/edit',
    navigate: createSpy()
  };
  const mockSharedDataService = {
    data$: of('test'),
    unsubscribe: createSpy(),
    setData: createSpy(),
    getErrorStatusObservable: createSpy().and.returnValue({
      pipe: createSpy().and.returnValue({ subscribe: createSpy() })
    })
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
      getSelectedRows: createSpy().and.returnValue([{ id: 1, name: 'Test' }]),
      forEachNode: createSpy()
    },
    rowIndex: 1,
    data: {
      name: 'Test',
      id: 1,
      canId: 1
    },
    columnApi: {
      getColumn: createSpy().and.returnValue({ setColDef: createSpy() }),
      setColumnVisible: createSpy()
    }
  } as any;

  const dummyArtifact: Artifact[] = [
    {
      hash: 'abc',
      id: 'abc',
      location: 'abc.json',
      status: 'Draft',
      type: 'CAN',
      wasModifiedContent: false,
      lastActivatedAt: '',
      lastActivatedBy: { email: '', firstName: '', lastName: '' },
      profileId: 123,
      isEmpty: false
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CanStepComponent],
      imports: [CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: SharedDataService, useValue: mockSharedDataService },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DialogRef,
          useValue: {
            config: {
              width: CnhDialogSize.L
            },
            closed: createSpy().and.returnValue(of('test'))
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanStepComponent);
    component = fixture.componentInstance;
    component['deviceType'] = 'PCM';
    spyOn(TestBed.get(Injector), 'get').and.returnValue({
      readonlyMode: false,
      generalInfoForm: new UntypedFormGroup({
        deviceType: new UntypedFormControl('PCM')
      }),
      form: new UntypedFormGroup({
        profiles: new UntypedFormControl(PCM_DEVICE_PROFILES),
        duties: new UntypedFormControl({}),
        canParameters: new UntypedFormControl([]),
        signalParameters: new UntypedFormControl([]),
        complexParameters: new UntypedFormControl([])
      })
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show message after params managing', () => {
    component['showSuccessMessage']('test');
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should show delete message', () => {
    component['showMessageAfterDeleting'](<DeleteMessageData<Parameter>>{
      deletedItem: {
        name: 'test'
      }
    });
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should open Parameters Dialog', fakeAsync(() => {
    component.activeTabIndex = 0;
    component.paramsMenuItems[0].command!();
    tick();
    expect(mockDialog.open).toHaveBeenCalled();
  }));

  it('should open Template Dialog', () => {
    component.paramsMenuItems[1].command!();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should open Edit Parameters Dialog', () => {
    component.paramsMenuItems[2].command!();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  describe('can params grid actions', () => {
    it('should open goto Linked Duty', () => {
      component.form.patchValue({ duties: { OFF: [{ id: '1', source: 'can', condition: 'gt', value: 123 }] } });
      (<ColDef>component.canParamsGridConfig.columnDefs![1])
        .cellRendererParams({ data: { canId: '1' } } as ICellRendererParams)
        .command();
      expect(mockDialog.closeAll).toHaveBeenCalled();

      (<ColDef>component.signalParamsGridConfig.columnDefs![1])
        .cellRendererParams({ data: { canId: '1' } } as ICellRendererParams)
        .command();
      expect(mockDialog.closeAll).toHaveBeenCalled();

      (<ColDef>component.complexParamsGridConfig.columnDefs![1])
        .cellRendererParams({ data: { canId: '1' } } as ICellRendererParams)
        .command();
      expect(mockDialog.closeAll).toHaveBeenCalled();
    });

    it('should perform comparator', () => {
      component.form.patchValue({ duties: { OFF: [{ id: '1', source: 'can', condition: 'gt', value: 123 }] } });
      const canParamNameResponse = (<ColDef>component.canParamsGridConfig.columnDefs![1]).comparator!(
        'B',
        'B',
        {} as RowNode,
        {} as RowNode,
        false
      );
      expect(canParamNameResponse).toBe(0);

      const canDisplayNameResponse = (<ColDef>component.canParamsGridConfig.columnDefs![2]).comparator!(
        'B',
        'B',
        {} as RowNode,
        {} as RowNode,
        false
      );
      expect(canDisplayNameResponse).toBe(0);

      const signalResponse = (<ColDef>component.signalParamsGridConfig.columnDefs![1]).comparator!(
        'B',
        'B',
        {} as RowNode,
        {} as RowNode,
        false
      );
      expect(signalResponse).toBe(0);
    });

    it('should not be hidden in edit mode', () => {
      const isHidden = (<ColDef>component.canParamsGridConfig.columnDefs![8]).cellRendererParams.actions[3].isHidden();
      expect(isHidden).toBeFalsy();

      const signalIsHidden = (<ColDef>(
        component.signalParamsGridConfig.columnDefs![8]
      )).cellRendererParams.actions[2].isHidden();
      expect(signalIsHidden).toBeFalsy();
    });

    it('should size column to fit in readonly mode', () => {
      component.readonlyMode = true;
      component.canParamsGridConfig.onGridReady!(gridParams);
      component.signalParamsGridConfig.onGridReady!(gridParams);
      component.complexParamsGridConfig.onGridReady!(gridParams);
      expect(gridParams.columnApi.getColumn).toHaveBeenCalled();
      expect(gridParams.columnApi.setColumnVisible).toHaveBeenCalled();
      component.readonlyMode = false;
    });
  });

  describe('parametersGridActionsColumn', () => {
    it('should open Param Details Dialog', () => {
      component['parametersGridActionsColumn'].cellRendererParams.actions[0].command({ params: gridParams });
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should open Copy Parameters Dialog', () => {
      component['parametersGridActionsColumn'].cellRendererParams.actions[1].command({ params: gridParams });
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should not be hidden in edit mode', () => {
      const isHidden = component['parametersGridActionsColumn'].cellRendererParams.actions[1].isHidden!();
      expect(isHidden).toBeFalsy();
    });

    it('should open Edit Parameters Dialog and call checkLinkedDuties', () => {
      component.editParamMode = true;
      component.deviceType = DEVICE_TYPES.PCM;

      const mockParams = {
        api: {
          applyTransaction: jasmine.createSpy(),
          sizeColumnsToFit: jasmine.createSpy(),
          getSelectedRows: jasmine.createSpy(),
          forEachNode: jasmine.createSpy()
        },
        rowIndex: 1,
        data: {
          name: 'Test',
          id: 1,
          canId: 1,
          userVisible: true
        },
        columnApi: {
          getColumn: jasmine.createSpy(),
          setColumnVisible: jasmine.createSpy()
        }
      };

      // Spy on checkLinkedDuties to monitor its execution
      const checkLinkedDutiesSpy = spyOn(component as any, 'checkLinkedDuties').and.callThrough();
      spyOn(component as any, 'openEditParameterDialog').and.callThrough();

      // Simulate clicking the edit button in the action column
      component['parametersGridActionsColumn'].cellRendererParams.actions[2].command({ params: mockParams });

      // Ensure checkLinkedDuties was called
      expect(checkLinkedDutiesSpy).toHaveBeenCalledWith('userVisible', mockParams);

      expect(component.openEditParameterDialog).toHaveBeenCalled();
    });

    it('should open Edit Parameters Dialog and call checkLinkedDuties', () => {
      // Set up component state
      component.editParamMode = true;
      component.deviceType = DEVICE_TYPES.PCM;
      const mockParams = {
        api: {
          applyTransaction: jasmine.createSpy(),
          sizeColumnsToFit: jasmine.createSpy(),
          getSelectedRows: jasmine.createSpy(),
          forEachNode: jasmine.createSpy()
        },
        rowIndex: 1,
        data: {
          name: 'Test',
          id: 1,
          canId: 1,
          userVisible: true
        },
        columnApi: {
          getColumn: jasmine.createSpy(),
          setColumnVisible: jasmine.createSpy()
        }
      };
      // Spy on checkLinkedDuties to monitor its execution
      const checkLinkedDutiesSpy = spyOn(component as any, 'checkLinkedDuties').and.callThrough();
      spyOn(component as any, 'openEditParameterDialog').and.callThrough();
      // Simulate clicking the edit button in the action column
      component['parametersGridActionsColumn'].cellRendererParams.actions[2].command({ params: mockParams });
      // Ensure checkLinkedDuties was called
      expect(checkLinkedDutiesSpy).toHaveBeenCalledWith('userVisible', mockParams);
      expect(component.openEditParameterDialog).toHaveBeenCalled();
    });

    it('should not be hidden in edit mode', () => {
      const isHidden = component['parametersGridActionsColumn'].cellRendererParams.actions[2].isHidden!();
      expect(isHidden).toBeFalsy();
    });

    it('should open Delete Parameters Dialog', () => {
      component['parametersGridActionsColumn'].cellRendererParams.actions[3].command({ params: gridParams });
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should not be hidden in edit mode', () => {
      const isHidden = component['parametersGridActionsColumn'].cellRendererParams.actions[3].isHidden!();
      expect(isHidden).toBeFalsy();
    });
  });

  // it('getCheckboxCellRendererColumn should change User Visible cell value', () => {
  //   component['getCheckboxCellRendererColumn']('User Visible', 'userVisible').cellRendererParams.command({
  //     data: { id: 1 }
  //   });
  //   expect((<ColDef>component.signalParamsGridConfig.columnDefs![7]).cellRendererParams.disabled()).toBeFalsy();
  // });

  it('updateParameterData should update parameter data', () => {
    component.gridParams = gridParams as any;
    component.updateParameterData({ id: 1 } as Parameter);
    expect(component['parameterFormData']).toEqual({ id: 1, canId: 1 } as Parameter);
  });

  it('should undo deletion', () => {
    component.form.value.duties = {
      IDLE: [{ parameter: 2, parameterType: 'can', condition: 'eq' }]
    };
    const deletedItem = { id: 1 };
    const linkedData = {
      IDLE: [{ parameter: 1, parameterType: 'can', condition: 'eq' }]
    };
    const messages = [{ data: { deletedItem } }];
    component.undoDeletion(
      <any>{ messages, cd: { detectChanges: createSpy() } },
      <any>{ type: 'canParameters', deletedItem, linkedData }
    );
    expect(component.form.value.canParameters.length).toBe(1);
  });

  it('should go to duty step', fakeAsync(() => {
    component.form.patchValue({
      duties: {
        OFF: [{ id: 1 }]
      }
    });
    component.goToDuty(1);
    tick();
    expect(routerMock.navigate).toHaveBeenCalled();
  }));

  it('should close confirm dialog', () => {
    component.onConfirmRemoveLinkedParam();
    expect(mockDialog.closeAll).toHaveBeenCalled();
  });

  it('should create parameter', fakeAsync(() => {
    component['parameterForm'] = {
      validateForm: createSpy(),
      form: {
        invalid: false
      }
    } as any;
    component.updateParameterData({ id: 1 } as Parameter);
    component.createParameter();
    tick();
    expect(mockMessageService.add).toHaveBeenCalled();
  }));

  it('should edit parameter', fakeAsync(() => {
    component.gridParams = gridParams as any;
    component['parameterForm'] = {
      validateForm: createSpy(),
      form: {
        invalid: false
      }
    } as any;

    component.artifacts = dummyArtifact;
    component.updateParameterData({ id: 1 } as Parameter);
    component.editParameter();
    tick();
    expect(mockMessageService.add).toHaveBeenCalled();
  }));

  it('should undo copy parameter', () => {
    component.form.patchValue({ canParameters: [{ canId: 2 }] });
    component.undoCopy({ canId: 1 } as Parameter);
    expect(mockMessageService.clear).toHaveBeenCalled();
  });

  it('should set tab', () => {
    component.onCanProfileTabChange({ index: 0 } as TabsEvent);
    expect(component.activeTabIndex).toBe(0);
  });

  it('should have parameterForm Invalid', () => {
    component['parameterForm'] = {
      validateForm: createSpy(),
      form: {
        invalid: true
      }
    } as any;

    component.editParameter();
    expect(component['parameterForm'].form.invalid).toBe(true);
  });

  it('should observe parameter changes', fakeAsync(() => {
    component.gridParams = gridParams as any;
    const spy = spyOn(component.form, 'patchValue');
    component['observeParameterChanges']();
    component.parameterChanged.next();
    tick(400);
    expect(spy).toHaveBeenCalled();
  }));
});
