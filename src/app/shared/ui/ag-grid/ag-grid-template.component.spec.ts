import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AgGridTemplateComponent } from './ag-grid-template.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { AgGridModule, AgGridAngular } from 'ag-grid-angular';
import { HttpClient } from '@angular/common/http';
import { GridApi, GridReadyEvent } from 'ag-grid-community';
import { of, throwError } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ParametersService } from '../../../modules/parameters/services/parameters.service';
import { DropdownChangeEvent } from '@interfaces/grid.interface';
import createSpy = jasmine.createSpy;
import { LicenseManager } from 'ag-grid-enterprise';
import { environment } from 'src/environments/environment';

describe('AgGridTemplateComponent', () => {
  let component: AgGridTemplateComponent;
  let fixture: ComponentFixture<AgGridTemplateComponent>;
  const mockMessageService = {
    add: createSpy()
  };
  const mockParametersService = {
    getParameters: createSpy().and.returnValue(of([]))
  };
  const api = {
    showNoRowsOverlay: createSpy(),
    hideOverlay: createSpy(),
    showLoadingOverlay: createSpy(),
    paginationSetPageSize: createSpy(),
    sizeColumnsToFit: createSpy(),
    setServerSideDatasource: createSpy(),
    setFilterModel: createSpy(),
    onFilterChanged: createSpy(),
    gridOptionsWrapper: { setProperty: createSpy() }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      imports: [AgGridModule],
      providers: [
        { provide: MessageService, useValue: mockMessageService },
        { provide: HttpClient, useValue: {} },
        { provide: ParametersService, useValue: mockParametersService }
      ],
      declarations: [AgGridTemplateComponent, AgGridAngular]
    }).compileComponents();
  });

  beforeEach(() => {
    LicenseManager.setLicenseKey(environment.agGridLicenseKey);
    fixture = TestBed.createComponent(AgGridTemplateComponent);
    const div: HTMLDivElement = document.createElement('div');
    div.className = 'ag-paging-panel';
    fixture.nativeElement.append(div);
    component = fixture.componentInstance;
    component['gridApi'] = api as unknown as GridApi;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getRows method', () => {
    const params: any = {
      success: createSpy(),
      api
    };

    it('on success', fakeAsync(() => {
      const data = { items: [] };
      component.gridService = createSpy().and.returnValue(of(data));
      component['dataSource'].getRows(params);
      tick(1);
      expect(params.api.showNoRowsOverlay).toHaveBeenCalled();
    }));

    it('on failed', fakeAsync(() => {
      component.gridService = createSpy().and.returnValue(throwError(() => new Error()));
      component['dataSource'].getRows(params);
      tick(1);
      expect(params.api.showNoRowsOverlay).toHaveBeenCalled();
    }));
  });

  it('should set ServerSideDatasource on init', () => {
    component.onGridReady({ api } as unknown as GridReadyEvent);
    expect(component['gridApi'].setServerSideDatasource).toHaveBeenCalled();
  });

  it('should set FilterModel on changes', () => {
    component.externalFilters = {};
    component.ngOnChanges();
    expect(component['gridApi'].setFilterModel).toHaveBeenCalled();
  });

  it('should call setServerSideDatasource method on update page size', () => {
    component.updatePageSize(<DropdownChangeEvent>{});
    expect(component['gridApi'].setServerSideDatasource).toHaveBeenCalled();
  });

  it('should call sizeColumnsToFit when columns size changes', fakeAsync(() => {
    component.sizeColumnsToFit();
    tick();
    expect(api.sizeColumnsToFit).toHaveBeenCalled();
  }));
});
