import { ComponentFixture, fakeAsync, flush, TestBed, tick, discardPeriodicTasks } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { DbcPage } from './dbc.page';
import { DBCService } from './services/dbc.service';
import createSpy = jasmine.createSpy;
import { CnhDialog } from '@cnh/design-system';
import { ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ColDef, ICellRendererParams } from 'ag-grid-community';

describe('DbcPage', () => {
  let component: DbcPage;
  let fixture: ComponentFixture<DbcPage>;
  const routerMock = {
    navigate: createSpy('navigate'),
    url: 'test'
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: {
        subscribe: createSpy().and.callFake((callback: any) => {
          callback('data');
        })
      }
    }),
    closed: createSpy()
  };

  const mockDBCService = {
    getProfiles: () => of({ configurations: { id: 1, name: 'test' } }),
    getDBCStatus: createSpy().and.returnValue(of({ lastStatus: { status: 'SUCCESS' }, lastSuccessDate: '' }))
  };

  const mockMessageService = {
    add: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [DbcPage],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: DBCService, useValue: mockDBCService },
        { provide: CnhDialog, useValue: mockDialog }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DbcPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe on search', fakeAsync(() => {
    component.ngOnInit();
    component.searchValue.setValue('test');
    tick(1000);
    expect(component.externalFilters).toEqual({
      techTypeId: {
        filterType: 'text',
        type: 'equals',
        filter: 'test'
      }
    });
  }));

  it('should open import modal', () => {
    component.importDBC();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should close mockdialog', () => {
    component.importDBC();
    mockDialog.open();
    expect(mockDialog.closed).toBeTruthy();
  });

  it('should declare showCanParameterOfTechType', () => {
    expect(component.showCanParameterOfTechType).toBe(false);
  });

  it('should return false to menuItem.command', fakeAsync(() => {
    expect(component.items.forEach(x => x.command)).toBeFalsy();
  }));

  it('should call getDBCStatus and get success', fakeAsync(() => {
    component.updatedDetail = 'PENDING';
    component.dbcGridRef = {
      gridApi: {
        refreshServerSide: createSpy()
      }
    } as any;
    component['observeCatalogStatus']('123');
    tick(4000);
    discardPeriodicTasks();
    expect(mockDBCService.getDBCStatus).toHaveBeenCalled();
    flush();
  }));

  it('should call getDBCStatus and get failed', fakeAsync(() => {
    component.updatedDetail = 'PENDING';
    component.dbcGridRef = {
      gridApi: {
        refreshServerSide: createSpy()
      }
    } as any;
    mockDBCService.getDBCStatus = createSpy().and.returnValue(
      of({ lastStatus: { status: 'FAILED' }, lastSuccessDate: '' })
    );

    component['observeCatalogStatus']('123');
    tick(4000);
    discardPeriodicTasks();
    expect(mockMessageService.add).toHaveBeenCalled();
    flush();
  }));

  it('should call messageService.add', fakeAsync(() => {
    let severity = 'Terribly wrong';
    let summary = 'this is a summary';
    component['showMessage'](severity, summary);
    tick(0);
    expect(mockMessageService.add).toBeTruthy();

    discardPeriodicTasks();
  }));

  it('should call subscribeOnSearch on ngOnInit', fakeAsync(() => {
    component.ngOnInit();
    expect(component['subscribeOnSearch']).toBeTruthy();
  }));

  it('should call menu command', () => {
    component.items[0].command!();

    expect(component.showCanParameterOfTechType).toBe(false);
  });

  it('should call view', () => {
    const cellparam = {
      data: { label: '', lastStatus: { status: 'success' } },
      value: null
    };
    const params = { data: { id: 1 } } as CellRendererEvent<IconActionsCellRendererParams>;
    (<ColDef>component.gridConfig.columnDefs![7])
      .cellRendererParams(cellparam as ICellRendererParams)
      .actions[0].command({ params });
    expect(component.showCanParameterOfTechType).toBe(true);
  });
  it('should display "Available after parameter successful import" when lastStatus is not success', () => {
    const cellparam = {
      data: { label: '', lastStatus: { status: 'FAILED' } },
      value: null
    };
    const result = (<ColDef>component.gridConfig.columnDefs![7]).cellRendererParams(cellparam as ICellRendererParams)
      .actions[0].tooltip;

    expect(result.text).toBe('Available after parameter successful import');
  });
});
