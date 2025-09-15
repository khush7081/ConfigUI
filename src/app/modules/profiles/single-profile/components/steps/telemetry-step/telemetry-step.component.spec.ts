import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TelemetryStepComponent } from './telemetry-step.component';
import createSpy = jasmine.createSpy;
import { ActivatedRoute } from '@angular/router';
import { CnhDialog, DialogRef } from '@cnh/design-system';
import { CnhDialogModule, CnhDialogSize } from '@cnh/design-system/kit/components/dialog';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, ErrorHandler, Injector } from '@angular/core';
import { of } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { DeleteMessageData, Metric } from '@interfaces/general.interface';
import { Parameter } from 'src/app/modules/parameters/services/parameters.models';
import { TabsEvent } from '@interfaces/tabs.interface';
import {
  ColDef,
  GridApi,
  ICellRendererParams,
  IDetailCellRendererParams,
  RowNode,
  GetRowIdParams,
  GridReadyEvent,
  GetDetailRowDataParams
} from 'ag-grid-community';
import { PermissionsService } from 'src/app/shared/services/permission/permission.service';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { Artifact } from 'src/app/modules/profiles/services/profiles.model';

describe('TelemetryStepComponent', () => {
  let component: TelemetryStepComponent;
  let fixture: ComponentFixture<TelemetryStepComponent>;
  const mockMessageService = {
    add: createSpy(),
    clear: createSpy()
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

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of({ value: [{ id: 1, name: 'Test', function: 'last' }] })
    }),
    closeAll: createSpy()
  };

  const mockParametersService = {
    getParameters: createSpy().and.returnValue(of([])),
    createParameter: createSpy().and.returnValue(of({ id: 1, canId: 2 })),
    updateParameter: createSpy().and.returnValue(of({ id: 1, canId: 2 })),
    generateParameters: createSpy().and.returnValue(of({ parameters: [{ id: 1, canId: 2 }] })),
    deleteProfileParameterById: createSpy().and.returnValue(of([]))
  };

  const mockMetricData: Metric = {
    name: 'Test',
    window: 1000,
    priority: 1,
    function: 'last'
  };

  const gridParams = {
    api: {
      applyTransaction: createSpy(),
      sizeColumnsToFit: createSpy(),
      getSelectedRows: createSpy().and.returnValue([{ id: 1, name: 'Test', canId: 1 }]),
      setRowData: createSpy(),
      getRowNode: createSpy().and.returnValue({ setData: createSpy() }),
      refreshCells: createSpy(),
      forEachNode: createSpy().and.callFake(callback => {
        const mockNodes = [{ data: { canId: 1, id: 1 } }, { data: { canId: 2, id: '2' } }];
        mockNodes.forEach(callback);
      }),
      deselectAll: createSpy(),
      getDetailGridInfo: createSpy().and.returnValue({
        api: {
          setRowData: createSpy()
        }
      })
    },
    rowIndex: 1,
    node: {
      data: {
        metrics: {
          data: []
        },
        name: 'Test',
        id: 1,
        canId: 1
      }
    },
    data: [
      {
        name: 'Test',
        id: 1,
        canId: 1,
        parameterGroup: '123',
        familyCode: '321'
      }
    ],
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

  const mockPermissionService = {
    hasPermissions: createSpy().and.returnValue(true)
  };

  const mockErrorHandler = {
    handleError: jasmine.createSpy('handleError')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TelemetryStepComponent],
      imports: [CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ErrorHandler, useValue: mockErrorHandler },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: PermissionsService, useValue: mockPermissionService },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DialogRef,
          useValue: {
            config: {
              width: CnhDialogSize.L
            },
            closed: createSpy().and.returnValue(of({ value: [] }))
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TelemetryStepComponent);
    component = fixture.componentInstance;
    component['deviceType'] = 'PCM';
    spyOn(TestBed.get(Injector), 'get').and.returnValue({
      readonlyMode: false,
      generalInfoForm: new UntypedFormGroup({
        deviceType: new UntypedFormControl('PCM')
      }),
      form: new UntypedFormGroup({
        duties: new UntypedFormControl({}),
        canParameters: new UntypedFormControl([]),
        signalParameters: new UntypedFormControl([]),
        gps: new UntypedFormControl([]),
        complexParameters: new UntypedFormControl([])
        // systemParameters: new UntypedFormControl([])
      })
    });
    component['gridApiList'].canGridApi.api = {
      forEachNode: createSpy(),
      refreshCells: createSpy(),
      deselectAll: createSpy(),
      getSelectedRows: createSpy().and.returnValue([{ id: 1, name: 'Test', canId: 1 }])
    } as unknown as GridApi;
    component['gridApiList'].gpsGridApi.api = {
      forEachNode: createSpy(),
      refreshCells: createSpy(),
      deselectAll: createSpy(),
      getSelectedRows: createSpy().and.returnValue([{ id: 1, name: 'Test', canId: 1 }])
    } as unknown as GridApi;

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

  it('should render details correctly using detailCellRenderer', () => {
    const spy = spyOn<any>(component, 'detailCellRenderer');
    const params = { data: mockMetricData } as any;
    component['detailCellRenderer'](params);
    expect(spy).toHaveBeenCalled();
    expect(component['telemetryMetrics']).toBeDefined();
  });

  describe('undo method', () => {
    it('should undo Parameter deletion', () => {
      component.form.value.duties = {
        IDLE: [{ parameter: 2, parameterType: 'can', condition: 'eq' }]
      };
      const deletedItem = { id: 1 };
      const linkedData = {
        IDLE: [{ parameter: 1, parameterType: 'can', condition: 'eq' }]
      };
      const messages = [{ data: { deletedItem } }];
      component.undo(
        <any>{ messages, cd: { detectChanges: createSpy() } },
        <any>{ type: 'canParameters', deletedItem, linkedData }
      );
      expect(component.form.value.canParameters.length).toBe(1);
    });

    it('should undo Metric deletion', () => {
      component.activeTabIndex = 3;
      component.form.patchValue({
        gps: [{ id: 1, displayName: 'Altitude', metrics: mockMetricData }]
      });

      const deletedItem = mockMetricData;
      const messages = [{ data: { deletedItem, detailsRowPosition: 0 } }];
      component.undo(
        <any>{ messages, cd: { detectChanges: createSpy() } },
        <any>{ type: 'gps', deletedItem, detailsRowPosition: 0 }
      );
      expect(component['gridApiList'].gpsGridApi.api.forEachNode).toHaveBeenCalled();
    });

    it('should undo Copy', () => {
      component.form.value.duties = {
        IDLE: [{ parameter: 2, parameterType: 'can', condition: 'eq' }]
      };
      const deletedItem = true;
      const messages = [{ data: { deletedItem } }];
      component.undo(<any>{ messages, cd: { detectChanges: createSpy() } }, <any>{ type: 'canParameters' });
      expect(component.form.value.canParameters.length).toBe(0);
    });
  });

  describe('parametersGridActionsColumn', () => {
    it('should open Metric Parameters Dialog', () => {
      component['parametersGridActionsColumn']
        .cellRendererParams({ data: { id: '1', metrics: { totalRecords: 0 } } })
        .actions[0].command({ params: gridParams });
      expect(mockDialog.open).toHaveBeenCalled();

      component['parametersGridActionsColumn']
        .cellRendererParams({ data: { id: '1', metrics: { totalRecords: 2 } } })
        .actions[0].command({ params: gridParams });
      expect(
        component['parametersGridActionsColumn'].cellRendererParams({ data: { id: '1', metrics: { totalRecrods: 2 } } })
          .actions[0].label
      ).toBe('Add Metric');
    });

    it('should hide edit and trash icons when activeTabIndex > 2', () => {
      component.activeTabIndex = 3;
      fixture.detectChanges();

      const cellRendererParams = (component as any).parametersGridActionsColumn.cellRendererParams({
        data: { metrics: { totalRecords: 0 } }
      });

      const editAction = cellRendererParams.actions.find((action: any) => action.iconName === 'edit-3');
      const trashAction = cellRendererParams.actions.find((action: any) => action.iconName === 'trash-2');

      expect(editAction.isHidden()).toBeTruthy();
      expect(trashAction.isHidden()).toBeTruthy();
    });

    it('should open metric dialog with multiple selection mode', () => {
      const mockSelectionMode = 'multiple';
      const mockMode = 'add';
      component.openMetricDialog(mockSelectionMode, gridParams, mockMode);
      expect(mockDialog.open).toHaveBeenCalled();
    });
    it('should open metric dialog with single selection mode', () => {
      const mockSelectionMode = 'single';
      const mockMode = 'edit';
      component.gridParams = gridParams;
      component.openMetricDialog(mockSelectionMode, gridParams, mockMode);
      expect(mockDialog.open).toHaveBeenCalled();
    });
    it('should display cell value for Metric Status column', () => {
      const result = (component['parametersGridMetricColumns'] as any)[0].valueGetter({
        node: {
          data: {
            metrics: {
              status: 'Added'
            }
          }
        }
      });

      expect(result).toBe('Added');
    });

    it('should display cell value for # of Metrics column', () => {
      const result = (component['parametersGridMetricColumns'] as any)[1].valueGetter({
        node: {
          data: {
            metrics: {
              totalRecords: 1
            }
          }
        }
      });

      expect(result).toBe('1');
    });

    it('should open View Parameters Dialog', () => {
      component['parametersGridActionsColumn']
        .cellRendererParams({ data: { id: '1' } })
        .actions[1].command({ params: gridParams });
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should not be hidden in edit mode', () => {
      component.readonlyMode = true;
      const isHidden = component['parametersGridActionsColumn'].cellRendererParams({ data: { id: '1' } }).actions[2]
        .isHidden!();
      expect(isHidden).toBeTruthy();
    });

    it('should not be hidden in metric action', () => {
      component.readonlyMode = true;
      const isHidden = component['parametersGridActionsColumn'].cellRendererParams({ data: { id: '1' } }).actions[0]
        .isHidden!();
      expect(isHidden).toBeTruthy();
    });

    it('should open Edit Parameters Dialog', () => {
      component['parametersGridActionsColumn']
        .cellRendererParams({ data: { id: '1' } })
        .actions[2].command({ params: gridParams });
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should not be hidden in delete mode', () => {
      component.readonlyMode = true;
      const isHidden = component['parametersGridActionsColumn'].cellRendererParams({ data: { id: '1' } }).actions[3]
        .isHidden!();
      expect(isHidden).toBeTruthy();
    });

    it('should open Delete Parameters Dialog', () => {
      component['parametersGridActionsColumn']
        .cellRendererParams({ data: { id: '1' } })
        .actions[3].command({ params: gridParams });
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should create parameter', fakeAsync(() => {
      component['parameterFormData'] = {
        name: 'Test',
        id: 1,
        canId: 1,
        parameterGroup: '123',
        familyCode: '321'
      } as Parameter;
      component['parameterForm'] = {
        validateForm: createSpy(),
        form: {
          invalid: false
        }
      } as any;
      component.createParameter();
      tick();
      expect(mockMessageService.add).toHaveBeenCalled();
    }));

    it('should create parameter on create flow', fakeAsync(() => {
      component['parameterFormData'] = { displayName: 'test', name: 'test' } as any;
      component['parameterForm'] = {
        validateForm: createSpy(),
        form: {
          invalid: false
        }
      } as any;
      component.flow = 'create';
      component.createParameter();
      tick();
      expect(component.form).toBeTruthy();
    }));

    it('should edit parameter', fakeAsync(() => {
      component['parameterFormData'] = {
        name: 'Test',
        id: 1,
        canId: 1,
        parameterGroup: '123',
        familyCode: '321',
        metrics: {
          data: [
            {
              function: 'last',
              parameterType: 'CAN',
              priority: 1,
              window: 1,
              name: '321'
            }
          ],
          totalRecords: 1
        }
      } as Parameter;
      component['parameter'] = {
        name: 'Test',
        id: 1,
        canId: 1,
        parameterGroup: '123',
        familyCode: '321',
        metrics: {
          data: [
            {
              function: 'last',
              parameterType: 'CAN',
              priority: 1,
              window: 1,
              name: '321'
            }
          ],
          totalRecords: 1
        }
      } as Parameter;
      component.gridParams = gridParams as any;
      component['parameterForm'] = {
        validateForm: createSpy(),
        form: {
          invalid: false
        }
      } as any;
      component.deviceType = DEVICE_TYPES.PCMX; // Simulate PCMX device type

      component.metricFormArray = [
        {
          name: '',
          function: 'last',
          window: 1,
          priority: 1
        }
      ];
      component.artifacts = dummyArtifact;

      component.editParameter();
      tick();
      expect(component.metricFormArray[0].name).toBe('321');
      expect(mockMessageService.add).toHaveBeenCalled();
    }));

    it('should set tab', () => {
      component.onCanProfileTabChange({ index: 0 } as TabsEvent);
      expect(component.activeTabIndex).toBe(0);
    });

    it('should have parameterForm Invalid', () => {
      component['parameterFormData'] = {
        name: 'Test',
        id: 1,
        canId: 1,
        parameterGroup: '123',
        familyCode: '321'
      } as Parameter;
      component['parameterForm'] = {
        validateForm: createSpy(),
        form: {
          invalid: true
        }
      } as any;

      component.editParameter();
      expect(component['parameterForm'].form.invalid).toBe(true);
    });
  });

  describe('detailCellRenderer', () => {
    it('should display cell value for METRIC NAME column', () => {
      component.deviceType = DEVICE_TYPES.PCMX;
      const result = component['detailCellRenderer'](gridParams).detailGridOptions.columnDefs[0].valueGetter({
        node: {
          data: mockMetricData
        }
      });

      expect(result).toBe('Test');
    });

    it('should display cell value for FUNCTION column', () => {
      const result = component['detailCellRenderer'](gridParams).detailGridOptions.columnDefs[2].valueGetter({
        node: {
          data: mockMetricData
        }
      });

      expect(result).toBe('last');
    });

    it('should display cell value for WINDOW column', () => {
      const result = component['detailCellRenderer'](gridParams).detailGridOptions.columnDefs[3].valueGetter({
        node: {
          data: mockMetricData
        }
      });

      expect(result).toBe('1000');
    });

    it('should display cell value for PRIORITY column', () => {
      const result = component['detailCellRenderer'](gridParams).detailGridOptions.columnDefs[4].valueGetter({
        node: {
          data: mockMetricData
        }
      });

      expect(result).toBe('1');
    });

    it('should open Edit Metric Dialog', () => {
      component['detailCellRenderer'](gridParams).detailGridOptions.columnDefs[5].cellRendererParams.actions[0].command(
        { params: gridParams }
      );

      expect(mockMessageService.add).toHaveBeenCalled();
    });

    it('should remove Metric', () => {
      component['detailCellRenderer'](gridParams).detailGridOptions.columnDefs[5].cellRendererParams.actions[1].command(
        { params: gridParams }
      );

      expect(mockMessageService.add).toHaveBeenCalled();
    });
  });

  it('should call generate parameter', () => {
    component.activeTabIndex = 3;
    component.generateParameters([]);

    component.generateParameters([{ id: 1 } as Parameter]);
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should hide edit if no permission', () => {
    component.activeTabIndex = 1;
    const param = {
      data: { label: '', value: null },
      value: null
    };
    const isHidden = (<ColDef>component['parametersGridActionsColumn'])
      .cellRendererParams(param as ICellRendererParams)
      .actions[1].isHidden();
    expect(isHidden).toBe(false);
  });

  it('should handle metric', () => {
    const masterGridParam = {
      data: { deviceType: 'PCMX', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const params = {
      data: { metrics: { data: [] } },
      node: { detailGridInfo: { api: { getStatusPanel: createSpy().and.returnValue(of({ hide: createSpy() })) } } }
    };
    component['telemetryMetrics'] = {
      '1': {
        items: [
          {
            version: 1,
            updatedBy: { email: 'a@123.com', firstName: 'abc', lastName: 'abc' },
            updatedAt: '2022-11-15',
            artifacts: [
              {
                hash: 'abc',
                id: 'abc',
                location: 'abc.json',
                status: 'Draft',
                type: 'CAN',
                wasModifiedContent: false,
                lastActivatedAt: '',
                lastActivatedBy: { email: '', firstName: '', lastName: '' }
              }
            ],
            comment: '',
            createdAt: '',
            createdBy: { email: '', firstName: '', lastName: '' },
            lastArtifactActivatedAt: '',
            lastArtifactActivatedBy: { email: '', firstName: '', lastName: '' }
          }
        ],
        page: 0,
        totalRecords: 3,
        successCallback: createSpy()
      }
    };

    component['handleMetrics'](params, '1', () => {}, masterGridParam as IDetailCellRendererParams);

    expect(component['telemetryMetrics']['1'].items.length).toBe(1);
  });

  it('should scroll to metric', () => {
    const api = {
      paginationGetPageSize: createSpy().and.returnValue(of(1)),
      paginationGoToPage: createSpy(),
      ensureNodeVisible: createSpy()
    } as unknown as GridApi;

    const node = {
      rowIndex: 1,
      setExpanded: createSpy()
    } as unknown as RowNode;

    component['scrollToMetric'](api, node);

    expect(node.setExpanded).toHaveBeenCalled();
  });

  it('should clean Metrics', () => {
    component['telemetryMetrics'] = {
      '1': {
        items: [
          {
            version: 1,
            updatedBy: { email: 'a@123.com', firstName: 'abc', lastName: 'abc' },
            updatedAt: '2022-11-15',
            artifacts: [
              {
                hash: 'abc',
                id: 'abc',
                location: 'abc.json',
                status: 'Draft',
                type: 'CAN',
                wasModifiedContent: false,
                lastActivatedAt: '',
                lastActivatedBy: { email: '', firstName: '', lastName: '' }
              }
            ],
            comment: '',
            createdAt: '',
            createdBy: { email: '', firstName: '', lastName: '' },
            lastArtifactActivatedAt: '',
            lastArtifactActivatedBy: { email: '', firstName: '', lastName: '' }
          }
        ],
        page: 0,
        totalRecords: 3,
        successCallback: createSpy()
      }
    };

    component['setCleanMetrics']('1');

    expect(component['telemetryMetrics']['1'].items.length).toBe(0);
  });

  it('should review Metric modal', () => {
    component.form.patchValue({
      complexParameters: [],
      signalParameters: [],
      gps: [],
      duties: { configs: {} },
      canParameters: [
        {
          canId: 1,
          confidential: true,
          signed: false,
          offset: 4,
          resolution: 8,
          parameterType: 'CAN',
          unit: 'test',
          unitCode: 'test',
          min: 0,
          max: 8,
          samplingPeriod: 1000,
          displayName: 'test param',
          line: 0,
          dlc: 8,
          canmsgidmask: '000FFFFF',
          canmsgid: '000FFFFF',
          datafilter: '000FFF',
          datafiltermask: '000FFF',
          startbit: 0,
          bitlen: 8,
          intel: false,
          name: 'test',
          encodedValues: {},
          metrics: {
            data: [
              {
                function: 'last',
                parameterType: 'CAN',
                priority: 1,
                window: 1,
                name: 'Test'
              }
            ],
            totalRecords: 1
          }
        }
      ]
    });
    component.reviewMetricModal();

    expect(component.activeTabIndex === 0).toBe(true);
  });

  it('should get row id', () => {
    const params = { data: { canId: 1 } } as GetRowIdParams;
    const id = component.canParamsGridConfig.getRowId!(params);
    expect([id.toString()]).toEqual(['1']);

    const signalid = component.signalParamsGridConfig.getRowId!(params);
    expect([signalid.toString()]).toEqual(['1']);

    const complexid = component.complexParamsGridConfig.getRowId!(params);
    expect([complexid.toString()]).toEqual(['1']);
  });

  it('should get row id for static grid', () => {
    const params = { data: { id: 1 } } as GetRowIdParams;

    const staticid = component.staticTelemetryParamsGridConfig.getRowId!(params);
    expect([staticid.toString()]).toEqual(['1']);
  });

  it('should call ongridready of gridconfig', () => {
    const api = { sizeColumnsToFit: createSpy() } as unknown as GridApi;
    const event = {
      api: api,
      type: {},
      columnApi: {
        getColumn: createSpy().and.returnValue({
          setColDef: createSpy(),
          getColDef: createSpy(),
          setActualWidth: createSpy()
        }),
        setColumnVisible: createSpy()
      }
    } as unknown as GridReadyEvent;
    component.canParamsGridConfig.onGridReady!(event);
    expect(component['gridApiList'].canGridApi.api).toEqual(event.api);

    component.signalParamsGridConfig.onGridReady!(event);
    expect(component['gridApiList'].signalGridApi.api).toEqual(event.api);

    component.complexParamsGridConfig.onGridReady!(event);
    expect(component['gridApiList'].complexGridApi.api).toEqual(event.api);

    component['detailCellRenderer'](gridParams).onGridReady!(event);
    expect(component.detailsGridApi).toEqual(event.api);
  });

  it('should call ongridready of static gridconfig', () => {
    const api = { sizeColumnsToFit: createSpy() } as unknown as GridApi;
    const event = {
      api: api,
      type: {},
      columnApi: {
        getColumn: createSpy().and.returnValue({
          setColDef: createSpy(),
          getColDef: createSpy(),
          setActualWidth: createSpy()
        }),
        setColumnVisible: createSpy()
      }
    } as unknown as GridReadyEvent;
    component.activeTabIndex = 3;
    component.staticTelemetryParamsGridConfig.onGridReady!(event);
    expect(component['gridApiList'].gpsGridApi.api).toEqual(event.api);

    // component.activeTabIndex = 4;
    // component.staticTelemetryParamsGridConfig.onGridReady!(event);
    // expect(component['gridApiList'].systemGridApi.api).toEqual(event.api);
  });

  it('should call detailCellRendererParams on gridconfig', () => {
    const masterGridParam = {
      data: { deviceType: 'PCMX', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const spy = spyOn<any>(component, 'detailCellRenderer');

    component.canParamsGridConfig.detailCellRendererParams(masterGridParam as IDetailCellRendererParams);
    component.signalParamsGridConfig.detailCellRendererParams(masterGridParam as IDetailCellRendererParams);
    component.complexParamsGridConfig.detailCellRendererParams(masterGridParam as IDetailCellRendererParams);
    component.staticTelemetryParamsGridConfig.detailCellRendererParams(masterGridParam as IDetailCellRendererParams);

    expect(spy).toHaveBeenCalled();
  });

  it('should validate before create parameter', fakeAsync(() => {
    component['parameterFormData'] = {
      name: 'Test',
      id: 1,
      canId: 1,
      parameterGroup: '123',
      familyCode: '321'
    } as Parameter;
    component['parameterForm'] = {
      validateForm: createSpy(),
      form: {
        invalid: true
      }
    } as any;
    const response = component.createParameter();
    tick();
    expect(response).toBeUndefined();
  }));

  it('should call getDetailRowData of gridconfig', () => {
    const params = { successCallback: createSpy() } as unknown as GetDetailRowDataParams;
    const spy = spyOn<any>(component, 'handleMetrics');
    component['detailCellRenderer'](gridParams).getDetailRowData!(params);
    expect(spy).toHaveBeenCalled();
  });

  it('should open the metric dialog and handle the closed event', () => {
    let mockSelectionMode = 'multiple';
    const mockMode = 'add';

    component.form.patchValue({
      complexParameters: [],
      signalParameters: [],
      gps: [],
      duties: { configs: {} },
      canParameters: [
        {
          canId: 1,
          confidential: true,
          signed: false,
          offset: 4,
          resolution: 8,
          parameterType: 'CAN',
          familyCode: 'TEST_CODE',
          unit: 'test',
          unitCode: 'test',
          min: 0,
          max: 8,
          samplingPeriod: 1000,
          displayName: 'test param',
          line: 0,
          parameterGroup: 'Hidden',
          dlc: 8,
          canmsgidmask: '000FFFFF',
          canmsgid: '000FFFFF',
          datafilter: '000FFF',
          datafiltermask: '000FFF',
          startbit: 0,
          bitlen: 8,
          intel: false,
          name: 'test',
          encodedValues: {},
          metrics: {
            data: [
              {
                function: 'last',
                parameterType: 'CAN',
                priority: 1,
                window: 1,
                name: 'Test'
              }
            ],
            totalRecords: 1
          }
        }
      ]
    });

    component.openMetricDialog(mockSelectionMode, gridParams, mockMode);

    expect(mockDialog.open).toHaveBeenCalled();
    expect(component.metricFormArray).toEqual([{ id: 1, name: 'Test', function: 'last' }] as any[]);
    expect(component['gridApiList'].canGridApi.api.refreshCells).toHaveBeenCalled();
    expect(component['gridApiList'].canGridApi.api.deselectAll).toHaveBeenCalled();

    mockSelectionMode = 'single';

    component.openMetricDialog(mockSelectionMode, gridParams, mockMode);
    expect(component['gridApiList'].canGridApi.api.refreshCells).toHaveBeenCalled();
    expect(component['gridApiList'].canGridApi.api.deselectAll).toHaveBeenCalled();
  });
});
