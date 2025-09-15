import { FooterModule } from './../../../../layout/footer/footer.module';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { CreateParameterComponent } from './create-parameter.component';
import { of } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { ActivatedRoute, Router } from '@angular/router';
import { ParametersService } from '../../services/parameters.service';
import { Parameter } from '../../services/parameters.models';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

describe('CreateParameterComponent', () => {
  let component: CreateParameterComponent;
  let fixture: ComponentFixture<CreateParameterComponent>;
  const routerMock = {
    navigate: createSpy()
  };
  const routeMock = {
    snapshot: {
      params: {
        type: 'can'
      }
    }
  };
  const mockParametersService = {
    createCanParameterTemplates: createSpy().and.returnValue(of([{}]))
  };
  const mockMessageService = {
    add: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateParameterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ParametersService, useValue: mockParametersService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: Router, useValue: routerMock }
      ],
      imports: [FooterModule, ReactiveFormsModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateParameterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update parameter form data', () => {
    component.updateParameterData({ name: 'test' } as Parameter);
    expect(component['parameter']).toEqual({ name: 'test' } as Parameter);
  });

  describe('createParameter method', () => {
    it('should create parameter', fakeAsync(() => {
      component['parameter'] = { name: 'test' } as Parameter;
      component.parameterForm = {
        validateForm: createSpy(),
        form: {
          invalid: false
        }
      } as any;
      component.createParameter();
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
      expect(component.createParameter()).toBeFalsy();
    });
  });
});
