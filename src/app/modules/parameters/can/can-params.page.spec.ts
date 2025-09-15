import { FormsModule } from '@angular/forms';
import { UiKitModule } from './../../../shared/ui/ui-kit/ui-kit.module';
import { HasPermissionDirective } from './../../../shared/directives/permission/permission';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CanParamsPage } from './can-params.page';
import { ActivatedRoute, Router } from '@angular/router';
import { PARAMETERS_SUBTABS } from '@constants/general.constants';
import createSpy = jasmine.createSpy;
import { of } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { CnhDialog } from '@cnh/design-system';
import { PermissionsService } from '../../../shared/services/permission/permission.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CanParamsPage', () => {
  let component: CanParamsPage;
  let fixture: ComponentFixture<CanParamsPage>;
  const routerMock = {
    navigate: createSpy(),
    url: '/parameters/can/list',
    snapshot: {
      queryParamMap: {
        get: createSpy().and.returnValue('sample template name')
      }
    }
  };

  const mockMessageService = {
    add: () => of({ severity: 'success', summary: '2 New CAN Parameters have been created!' })
  };

  const mockPermissionService = {
    hasPermissions: () => true
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of([{ id: 1, name: 'Test' }])
    })
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CnhDialogModule, UiKitModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ActivatedRoute, useValue: routerMock },
        { provide: CnhDialog, useValue: mockDialog },
        { provide: PermissionsService, useValue: mockPermissionService }
      ],
      declarations: [CanParamsPage, HasPermissionDirective]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanParamsPage);
    component = fixture.componentInstance;
    component.activeTab = PARAMETERS_SUBTABS[0];
    component.tabs = PARAMETERS_SUBTABS;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate on change', () => {
    component.onChange({ value: { path: 'list', header: 'List' } });
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should import data', () => {
    component.importData();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should set searchValue', () => {
    component.searchValue = 'test';
    expect(component.searchValue).toBe('test');
  });

  it('should route on create template', () => {
    component.createTemplate();
    routerMock.url = '/parameters/can/templates/create';
    fixture.detectChanges();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should route on create parameter page', () => {
    component.createParameter();
    expect(routerMock.navigate).toHaveBeenCalled();
  });
  it('should set activeTab to default when no matching path found', () => {
    routerMock.url = '/some/unknown/url';
    component.activeTab = component.tabs.find(item => routerMock.url.includes(item.path)) || PARAMETERS_SUBTABS[0];
    expect(component.activeTab).toBe(PARAMETERS_SUBTABS[0]);
  });
});
