import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import createSpy = jasmine.createSpy;
import { CreateTemplateComponent } from './create-template.component';
import { of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from '@cnh/design-system/api';
import { ParametersService } from '../../services/parameters.service';
import { Parameter } from '../../services/parameters.models';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
describe('CreateTemplateComponent', () => {
  let component: CreateTemplateComponent;
  let fixture: ComponentFixture<CreateTemplateComponent>;
  let inputData: Parameter = {
    id: 1,
    domain: 'string',
    profile: 'string',
    confidential: true,
    signed: true,
    deleted: true,
    offset: 1,
    resolution: 1,
    valueType: 'string',
    parameterType: 'string',
    familyCode: 'string',
    reportType: 'string',
    unit: 'string',
    unitCode: 'string',
    encodedValues: {},
    displayUnitCodes: {},
    visibility: 'string',
    min: 1,
    max: 1,
    minSamples: 1,
    maxSamples: 1,
    samplingPeriod: 1,
    displayName: 'string',
    userVisible: true,
    parameter: 'string',
    samplingFrequency: 1
  };
  const routerMock = {
    navigate: createSpy(),
    url: '/parameters/can/templates',
    snapshot: {
      params: {
        type: 'can'
      }
    }
  };
  const mockParametersService = {
    getCanTemplateParameters: () => of([{ name: 'test', displayname: 'test description' }]),
    deleteTemplateById: () => of(),
    postCanTemplate: createSpy('postCanTemplate').and.returnValue(of({})),
    updateCanTemplateParameters: createSpy('updateCanTemplateParameters').and.returnValue(of({}))
  };
  const mockMessageService = {
    add: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ParametersService, useValue: mockParametersService }
      ],
      declarations: [CreateTemplateComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate on cancel', () => {
    component.onCreateTemplateCancel();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should set searchValue', () => {
    component.searchValue = 'test';
    expect(component.searchValue).toBe('test');
  });

  it('should return on save edit template for invalid form', () => {
    component.templateForm = new UntypedFormGroup({
      templateName: new UntypedFormControl(''),
      parameters: new UntypedFormControl([]),
      description: new UntypedFormControl('')
    });
    fixture.detectChanges();
    expect(component.saveNewTemplate()).toBeFalsy();
  });

  it('should call api on save edit template for valid form', fakeAsync(() => {
    component.templateForm = new UntypedFormGroup({
      templateName: new UntypedFormControl('Test name'),
      parameters: new UntypedFormControl([inputData]),
      description: new UntypedFormControl('Test description')
    });
    fixture.detectChanges();
    component.saveNewTemplate();
    expect(mockParametersService.postCanTemplate).toHaveBeenCalled();
    expect(mockParametersService.updateCanTemplateParameters).toHaveBeenCalled();
    flush();
  }));
});
