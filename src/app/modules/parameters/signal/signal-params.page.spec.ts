import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignalParamsPage } from './signal-params.page';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import createSpy = jasmine.createSpy;
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { MessageService } from '@cnh/design-system/api';
import { CnhDialog } from '@cnh/design-system';
import { PARAMETERS_SUBTABS } from '@constants/general.constants';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('SignalParamsPage', () => {
  let component: SignalParamsPage;
  let fixture: ComponentFixture<SignalParamsPage>;
  const routerMock = {
    navigate: createSpy(),
    url: '/parameters/signal/list',
    snapshot: {
      queryParamMap: {
        get: createSpy().and.returnValue('sample template name')
      }
    }
  };

  const mockMessageService = {
    add: () => of({ severity: 'success', summary: '2 New Signal Parameters have been created!' })
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of([{ id: 1, name: 'Test' }])
    })
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CnhDialogModule],
      declarations: [SignalParamsPage],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ActivatedRoute, useValue: routerMock },
        { provide: CnhDialog, useValue: mockDialog }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SignalParamsPage);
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
});
