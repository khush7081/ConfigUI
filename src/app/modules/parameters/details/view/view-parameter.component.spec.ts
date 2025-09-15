import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewParameterComponent } from './view-parameter.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ParametersService } from '../../services/parameters.service';
import { of } from 'rxjs';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { CAN_PARAMETER_BREADCRUMBS, SIGNAL_PARAMETER_BREADCRUMBS } from '@constants/breadcrumbs.constants';
import { Parameter } from '../../services/parameters.models';

describe('CanDetailsPage', () => {
  let component: ViewParameterComponent;
  let fixture: ComponentFixture<ViewParameterComponent>;
  const routeMock = {
    snapshot: {
      params: {
        id: 2
      }
    }
  };
  const routerMock = {
    navigate: createSpy()
  };
  const mockParametersService = {
    getParameterTemplateById: createSpy().and.returnValue(of([]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: Router, useValue: routerMock },
        { provide: ParametersService, useValue: mockParametersService }
      ],
      declarations: [ViewParameterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewParameterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get parameter by id', () => {
    component.ngOnInit();
    expect(mockParametersService.getParameterTemplateById).toHaveBeenCalled();
  });

  it('should navigate to CAN parameters', () => {
    component.onCancel();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should set CAN_PARAMETER_BREADCRUMBS when parameterType is CAN', () => {
    const mockParameter = { parameterType: PARAMETERS_TYPES.can } as Parameter;
    mockParametersService.getParameterTemplateById.and.returnValue(of(mockParameter));
    component.ngOnInit();
    expect(component.breadcrumbs).toEqual(CAN_PARAMETER_BREADCRUMBS);
  });

  it('should set SIGNAL_PARAMETER_BREADCRUMBS when parameterType is SIGNAL', () => {
    const mockParameter = { parameterType: PARAMETERS_TYPES.signal } as Parameter;
    mockParametersService.getParameterTemplateById.and.returnValue(of(mockParameter));
    component.ngOnInit();
    expect(component.breadcrumbs).toEqual(SIGNAL_PARAMETER_BREADCRUMBS);
  });

  it('should navigate to CAN parameters on cancel when parameterType is CAN', () => {
    component.parameter = { parameterType: PARAMETERS_TYPES.can } as Parameter;
    component.onCancel();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/parameters/can']);
  });

  it('should navigate to SIGNAL parameters on cancel when parameterType is SIGNAL', () => {
    component.parameter = { parameterType: PARAMETERS_TYPES.signal } as Parameter;
    component.onCancel();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/parameters/signal']);
  });

  it('should call detectChanges after getting parameter data', () => {
    const mockParameter = { parameterType: PARAMETERS_TYPES.can } as Parameter;
    const mockChangeDetectorRef = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges']);
    component['cd'] = mockChangeDetectorRef;
    mockParametersService.getParameterTemplateById.and.returnValue(of(mockParameter));
    component.ngOnInit();
    expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
  });
});
