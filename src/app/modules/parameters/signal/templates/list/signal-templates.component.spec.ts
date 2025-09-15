import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignalTemplatesComponent } from './signal-templates.component';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ParametersService } from '../../../services/parameters.service';
import { SharedDataService } from '../../../../../shared/services/shared-data/shared-data.service';
import createSpy = jasmine.createSpy;
import { MessageService } from '@cnh/design-system/api';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { CnhDialog } from '@cnh/design-system';
import { ColDef } from 'ag-grid-community';
import { PermissionsService } from '../../../../../shared/services/permission/permission.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SignalTemplatesComponent', () => {
  let component: SignalTemplatesComponent;
  let fixture: ComponentFixture<SignalTemplatesComponent>;

  const gridParams = {
    api: {
      refreshServerSide: createSpy(),
      sizeColumnsToFit: createSpy()
    },
    data: {
      name: 'Test Name',
      id: 363
    }
  } as any;

  const routerMock = {
    navigate: createSpy(),
    url: '/parameters/can/templates'
  };

  const mockSharedDataService = {
    data$: of('test'),
    unsubscribe: createSpy(),
    setData: createSpy()
  };

  const mockParametersService = {
    getCanTemplateParameters: () => of([{ name: 'test', displayname: 'test description' }]),
    deleteTemplateById: createSpy().and.returnValue(of({})),
    postCanTemplate: createSpy().and.returnValue(of({ id: 1, name: 'test', description: 'test description' })),
    getTemplateParameterByTemplateId: createSpy().and.returnValue(of([{ id: 1, name: 'test' }])),
    updateCanTemplateParameters: createSpy().and.returnValue(of([]))
  };

  const mockMessageService = {
    add: createSpy()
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
        { provide: MessageService, useValue: mockMessageService },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: PermissionsService, useValue: mockPermissionsService },
        { provide: CnhDialog, useValue: mockDialog }
      ],
      imports: [CnhDialogModule],
      declarations: [SignalTemplatesComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SignalTemplatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe on init', () => {
    component.ngOnInit();
    mockSharedDataService.data$.subscribe(data => {
      expect(component.searchModel).toEqual({
        condition: 'or',
        name: {
          type: 'contains',
          filter: data,
          filterType: 'text'
        },
        description: {
          filterType: 'text',
          type: 'contains',
          filter: data
        }
      });
    });
  });

  it('should open Copy Dialog', () => {
    (<ColDef>component.gridConfig.columnDefs![2]).cellRendererParams.actions[0].command({ params: gridParams });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should navigate to Edit Template page', () => {
    (<ColDef>component.gridConfig.columnDefs![2]).cellRendererParams.actions[1].command({ params: gridParams });
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should delete template', () => {
    (<ColDef>component.gridConfig.columnDefs![2]).cellRendererParams.actions[2].command({ params: gridParams });
    expect(mockMessageService.add).toHaveBeenCalled();
  });
});
