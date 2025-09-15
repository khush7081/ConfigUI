import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { SignalParametersComponent } from './signal-parameters.component';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { of } from 'rxjs';
import { ParametersService } from '../../../services/parameters.service';
import { SharedDataService } from '../../../../../shared/services/shared-data/shared-data.service';
import createSpy = jasmine.createSpy;
import { MessageService } from '@cnh/design-system/api';
import { CnhDialog, DialogRef } from '@cnh/design-system';
import { CnhDialogModule, CnhDialogSize } from '@cnh/design-system/kit/components/dialog';
import { PermissionsService } from '../../../../../shared/services/permission/permission.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

const gridParams = {
  api: {
    sizeColumnsToFit: createSpy(),
    refreshServerSide: createSpy()
  },
  data: {
    familyCode: 'TASK_CODE',
    displayName: 'display name',
    domain: 'AG',
    name: 'testing Name',
    id: 363,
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
    engineeredValues: [{ rawValue: 1, engineeredValue: 1 }]
  },
  rowIndex: 1
} as any;
describe('SignalParametersComponent', () => {
  let component: SignalParametersComponent;
  let fixture: ComponentFixture<SignalParametersComponent>;
  const routerMock = {
    navigate: createSpy(),
    url: '/parameters/can/list'
  };
  const mockMessageService = {
    add: createSpy()
  };
  const mockSharedDataService = {
    data$: of('test'),
    unsubscribe: createSpy(),
    setData: createSpy()
  };
  const mockParametersService = {
    getParameters: () => of([]),
    getFilterValues: () => of([]),
    createCanParameterTemplates: createSpy('copy service').and.returnValue(of([{}])),
    deleteParameterById: createSpy('delete service spy').and.returnValue(of({})),
    updateCanParameterTemplates: createSpy('update service').and.returnValue(of({}))
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of([{ id: 1, name: 'Test' }])
    })
  };

  const mockPermissionsService = {
    hasPermissions: createSpy().and.returnValue(true)
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: SharedDataService, useValue: mockSharedDataService },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: PermissionsService, useValue: mockPermissionsService },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DialogRef,
          useValue: {
            config: {
              width: CnhDialogSize.L
            }
          }
        }
      ],
      imports: [CnhDialogModule],
      declarations: [SignalParametersComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SignalParametersComponent);
    component = fixture.componentInstance;
    component['gridParams'] = gridParams;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe on init ', () => {
    component.ngOnInit();
    mockSharedDataService.data$.subscribe(data => {
      expect(component.externalFilters).toEqual({
        name: {
          filterType: 'text',
          type: 'contains',
          filter: data
        }
      });
    });
  });

  it('should get filter values', () => {
    const params: any = {
      success: createSpy(),
      column: {
        getColId: createSpy()
      },
      rowIndex: 1
    };
    (<ColDef>component.gridConfig.columnDefs![7]).filterParams.values(params);
    expect(params.success).toHaveBeenCalled();
  });

  it('should navigate on command', () => {
    (<ColDef>component.gridConfig.columnDefs![10]).cellRendererParams.actions[0].command({});
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should trigger confirmation dialog', () => {
    (<ColDef>component.gridConfig.columnDefs![10]).cellRendererParams.actions[3].command({ params: gridParams });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should open Copy Parameter dialog with first action', () => {
    (<ColDef>component.gridConfig.columnDefs![10]).cellRendererParams.actions[1].command({ params: gridParams });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should open Copy Parameter dialog with second action', () => {
    (<ColDef>component.gridConfig.columnDefs![10]).cellRendererParams.actions[2].command({ params: gridParams });
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  describe('delete method', () => {
    it('should call hard delete service', fakeAsync(() => {
      component.callHardDeleteService(component.gridParams);
      expect(mockParametersService.deleteParameterById).toHaveBeenCalled();
      flush();
    }));
  });
});
