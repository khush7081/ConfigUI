import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { EditParameterComponent } from './edit-parameter.component';
import { ParametersService } from '../../services/parameters.service';
import { MessageService } from '@cnh/design-system/api';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';
import { Parameter } from '../../services/parameters.models';
import createSpy = jasmine.createSpy;

describe('EditParameterComponent', () => {
  let component: EditParameterComponent;
  let fixture: ComponentFixture<EditParameterComponent>;
  const routerMock = {
    navigate: createSpy()
  };
  const routeMock = {
    snapshot: {
      params: {
        id: 2,
        type: 'can'
      }
    }
  };
  const mockParametersService = {
    updateCanParameterTemplates: createSpy().and.returnValue(of({})),
    getParameterTemplateById: createSpy().and.returnValue(of({}))
  };
  const mockMessageService = {
    add: createSpy()
  };
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditParameterComponent],
      providers: [
        { provide: ParametersService, useValue: mockParametersService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditParameterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should update parameter form data', () => {
    component.updateParameterData({ name: 'test' } as Parameter);
    expect(component['parameterFormData']).toEqual({ name: 'test' } as Parameter);
  });

  describe('updateParameter method', () => {
    it('should update parameter', fakeAsync(() => {
      component['parameter'] = { name: 'test', id: 1 } as Parameter;
      component['parameterFormData'] = { name: 'new name' } as Parameter;
      component.parameterForm = {
        validateForm: createSpy(),
        form: {
          invalid: false
        }
      } as any;
      component.updateParameter();
      tick(1);
      expect(mockMessageService.add).toHaveBeenCalled();
      flush();
    }));

    it('should not create parameter if form is not valid', () => {
      component.parameterForm = {
        validateForm: createSpy(),
        form: {
          invalid: true
        }
      } as any;
      expect(component.updateParameter()).toBeFalsy();
    });

    it('should navigate if form is equal', () => {
      component['parameter'] = { name: 'test', id: 1 } as Parameter;
      component['parameterFormData'] = { name: 'test' } as Parameter;
      component.parameterForm = {
        validateForm: createSpy(),
        form: {
          invalid: false
        }
      } as any;
      component.updateParameter();
      expect(routerMock.navigate).toHaveBeenCalled();
    });
  });
});
