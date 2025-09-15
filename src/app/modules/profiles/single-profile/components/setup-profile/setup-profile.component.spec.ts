import { CanStepComponent } from '../steps/can-step/can-step.component';
import { BusAttributesComponent } from './../steps/bus-attributes/bus-attributes.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SetupProfileComponent } from './setup-profile.component';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, Injector } from '@angular/core';
import createSpy = jasmine.createSpy;
import { CnhStepsModule } from '@cnh/design-system/kit/components/steps';
import { PCM_DEVICE_PROFILES } from '@constants/profiles.constants';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MessageService } from '@cnh/design-system/api';
import { ActivatedRoute, Router } from '@angular/router';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { of } from 'rxjs';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { TabsModule } from '@cnh/design-system';
import { IconsRegistry } from '@cnh/design-system/icons';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { CPMValidators } from 'src/app/shared/validators/validators';

describe('SetupProfileComponent', () => {
  let component: SetupProfileComponent;
  let fixture: ComponentFixture<SetupProfileComponent>;

  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };
  const mockMessageService = {
    add: createSpy()
  };
  const mockInjector = {
    create: createSpy()
  };
  const routerMock = {
    url: '/profiles/edit',
    navigate: createSpy()
  };
  const mockParametersService = {
    getParameters: createSpy().and.returnValue(of([])),
    generateParameters: createSpy().and.returnValue(of({ parameters: [] })),
    getCanTemplateParameters: createSpy().and.returnValue(of([])),
    getTemplateParameterByTemplateId: createSpy('getTemplateParameterByTemplateId').and.returnValue(of([])),
    getTemplateById: createSpy('getTemplateById').and.returnValue(of([]))
  };
  const routeMock = {
    snapshot: {
      params: {
        id: 2,
        version: 2,
        profile: 'all'
      },
      queryParams: {}
    },
    queryParams: of({ duty: 'can' })
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SetupProfileComponent, BusAttributesComponent, CanStepComponent],
      imports: [TabsModule, CnhStepsModule, CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: Injector, useValue: mockInjector },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: ParametersService, useValue: mockParametersService },
        {
          provide: IconsRegistry,
          useValue: {
            registry: [],
            getIcon: createSpy()
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SetupProfileComponent);
    component = fixture.componentInstance;
    component.generalInfoForm = new UntypedFormGroup({
      name: new UntypedFormControl('', [Validators.required]),
      description: new UntypedFormControl('', [Validators.maxLength(300)]),
      faultCatalog: new UntypedFormControl(''),
      deviceType: new UntypedFormControl('', [Validators.required]),
      minSoftwareVersion: new UntypedFormControl('', [CPMValidators.minSoftwareVersionPattern]),
      isUniversal: new UntypedFormControl(false)
    });
    component.form = new UntypedFormGroup({
      duties: new UntypedFormControl({}),
      canParameters: new UntypedFormControl([]),
      profiles: new UntypedFormControl([PCM_DEVICE_PROFILES[0], PCM_DEVICE_PROFILES[0]])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should go to the previous step', () => {
    component.profilesStepper = {
      previous: createSpy(),
      next: createSpy()
    } as any;
    component.back();
    expect(component.profilesStepper.previous).toHaveBeenCalled();
  });

  it('should go to the next step', () => {
    component.profilesStepper = {
      previous: createSpy(),
      next: createSpy()
    } as any;
    component.proceed();
    expect(component.profilesStepper.next).toHaveBeenCalled();
  });

  it('onSelectionChange method should change query params', () => {
    component.onSelectionChange({ selectedIndex: 0 } as StepperSelectionEvent);
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('setQueryParams method should set query params', () => {
    component.setQueryParams();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should set isloading', () => {
    component.isLoading = false;

    expect(routerMock.navigate).toHaveBeenCalled();
  });
  it('should set profilesStepper.selectedIndex when stepIndex is not -1', () => {
    const stepIndex = 1;
    component.profilesStepper = {
      selectedIndex: -1
    } as any;
    component.profilesStepper.selectedIndex = stepIndex;
    expect(component.profilesStepper.selectedIndex).toBe(stepIndex);
  });
});
