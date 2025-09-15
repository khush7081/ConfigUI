import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { CreateProfilePage } from './create-profile-page.component';
import { ProfilesService } from '../../services/profiles.service';
import { MessageService } from '@cnh/design-system/api';
import { ActivatedRoute, Router } from '@angular/router';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { of, throwError } from 'rxjs';
import createSpy = jasmine.createSpy;
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DEVICE_TYPES, PCM_DEVICE_PROFILES, SHARED_DATA_EVENTS } from '@constants/profiles.constants';
import { CpmProfileTypeChange } from '../../../../shared/ui/profile-type/profile-type.component';
import { ParametersService } from '../../../parameters/services/parameters.service';
import { CnhStepsModule } from '@cnh/design-system/kit/components/steps';
import {
  ActivateArtifactsBody,
  Artifact,
  ArtifactsBody,
  ConfigurationBody,
  ProfileSelection
} from '../../services/profiles.model';
import { CnhDialog } from '@cnh/design-system';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { PermissionsService } from '../../../../shared/services/permission/permission.service';
import { SetupProfileComponent } from '../components/setup-profile/setup-profile.component';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { DomainType, PARAMETERS_TYPES } from '@constants/general.constants';
import { toKebabCase } from 'src/app/utils/utils';
import { getArtifactId } from '../../profiles-utils/profiles-utils';
describe('CreateProfilePage', () => {
  let component: CreateProfilePage;
  let fixture: ComponentFixture<CreateProfilePage>;
  const routerMock = {
    navigate: createSpy(),
    navigateByUrl: createSpy(),
    url: '/configurations/create'
  };

  const dummyArtifact: Artifact[] = [
    {
      hash: 'abc',
      id: 'abc',
      location: 'abc.json',
      status: 'Draft',
      type: 'CAN',
      wasModifiedContent: false,
      lastActivatedAt: '',
      lastActivatedBy: { email: '', firstName: '', lastName: '' },
      profileId: 123,
      isEmpty: false
    }
  ];
  const routeMock = {
    snapshot: {
      queryParams: {
        step: 'general-information'
      }
    }
  };

  const formData = {
    canParameters: [
      {
        canId: 11,
        templateId: 'template1',
        name: 'name1',
        parameterType: 'type1',
        familyCode: 'FAMILY_CODE',
        parameterGroup: 'PARAMETER_GROUP'
      }
    ],
    signalParameters: [
      {
        canId: 12,
        templateId: 'template2',
        name: 'name2',
        parameterType: 'type2',
        familyCode: 'FAMILY_CODE2',
        parameterGroup: 'PARAMETER_GROUP2'
      }
    ]
  };

  const mockPermissionsService = {
    hasPermissions: createSpy().and.returnValue(true)
  };
  const mockSharedDataService = {
    getErrorStatusObservable: createSpy().and.returnValue(of(true)),
    setData: createSpy()
  };
  const mockProfilesService = {
    createConfiguration: createSpy().and.returnValue(of({})),
    updateConfiguration: createSpy().and.returnValue(of({})),
    deleteArtifact: createSpy().and.returnValue(of({})),
    generateEmptyArtifacts: createSpy().and.returnValue(of({ items: ['artifact1', 'artifact2'] })),
    getDeviceTypes: createSpy().and.returnValue(of([])),
    updateArtifacts: createSpy().and.returnValue(of({ version: 1 })),
    activateArtifacts: createSpy().and.returnValue(of({})),
    getFaultCatalogs: createSpy().and.returnValue(of([])),
    deleteConfiguration: createSpy().and.returnValue(of([])),
    getSearchedProductItems: createSpy().and.returnValue(
      of({
        validItems: [{ name: '1233', type: 'TECH_TYPE', livestreamMode: true }],
        validationErrors: [
          {
            name: '123254',
            message: 'TECH_TYPE configuration already exist',
            configurationId: '1',
            configurationName: 'point1'
          },
          {
            name: '510257000',
            message: 'TECH_TYPE configuration not found',
            configurationId: '2',
            configurationName: 'point1'
          }
        ]
      })
    ),
    getSearchedProductItemsConflicts: createSpy().and.returnValue(
      of({
        items: [
          { name: '510258000', message: 'TECH_TYPE not found', configurationId: '1', configurationName: 'point1' }
        ]
      })
    )
  };
  const mockMessageService = {
    add: createSpy()
  };
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };
  const mockParametersService = {
    getParameters: createSpy().and.returnValue(of([])),
    generateParameters: createSpy().and.returnValue(of({ parameters: [] })),
    generateParametersBulk: createSpy().and.returnValue(of({ parameters: [formData] })),
    getCanTemplateParameters: createSpy().and.returnValue(of({ items: [{ id: 1, name: 'test' }] }))
  };
  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: {
        subscribe: createSpy().and.callFake((callback: any) => {
          callback({ items: [{ name: 1, livestreamMode: true, type: 1 }] });
        })
      }
    }),
    closeAll: createSpy()
  };
  const artifactsBody: ArtifactsBody = {
    content: {
      schema_version: '1.0',
      profileName: 'test',
      tag: 'PCM_X',
      faultCatalog: '',
      description: '',
      isUniversal: false,
      revision: '1',
      models: ['12345'],
      minSoftwareVersion: '01.01.01.1111'
    }
  };

  const activateRevisionBody: ActivateArtifactsBody = {
    configurationId: '111111',
    version: '1',
    artifactTypes: []
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateProfilePage],
      imports: [CnhStepsModule, CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: ProfilesService, useValue: mockProfilesService },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: PermissionsService, useValue: mockPermissionsService },
        { provide: CnhDialog, useValue: mockDialog },
        { provide: SharedDataService, useValue: mockSharedDataService }
      ]
    }).compileComponents();
  });
  beforeEach(() => {
    fixture = TestBed.createComponent(CreateProfilePage);
    component = fixture.componentInstance;
    component.profilesSetup = {
      profilesStepper: {
        selectedIndex: 0,
        next: createSpy(),
        steps: []
      }
    } as any;
    component.configurationStepper = {
      selectedIndex: 0,
      next: createSpy()
    } as any;
    component.generalInfoForm = new UntypedFormGroup({
      name: new UntypedFormControl('', [Validators.required]),
      description: new UntypedFormControl(''),
      faultCatalog: new UntypedFormControl(''),
      isUniversal: new UntypedFormControl(false),
      deviceType: new UntypedFormControl('CM1X', [Validators.required]),
      revision: new UntypedFormControl(),
      domain: new UntypedFormControl('')
    });
    component.form = new UntypedFormGroup({
      assignmentEntities: new UntypedFormControl([], [Validators.required]),
      profiles: new UntypedFormControl(
        PCM_DEVICE_PROFILES.map((profile: ProfileSelection) => ({
          ...profile,
          selected: true
        }))
      ),
      canParameters: new UntypedFormControl([], [Validators.required]),
      signalParameters: new UntypedFormControl([]),
      complexParameters: new UntypedFormControl([]),
      gps: new UntypedFormControl([]),
      lines: new UntypedFormControl([]),
      duties: new UntypedFormControl({}),
      dutyTree: new UntypedFormControl({}),
      longIdleThresholdSec: new UntypedFormControl(600, [Validators.required]),
      artifacts: new UntypedFormControl([])
    });
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should navigate to Profiles page on cancel', () => {
    component.onCancel();
    expect(routerMock.navigate).toHaveBeenCalled();
  });
  describe('canDeactivate method', () => {
    it('should return true', () => {
      expect(component.canDeactivate()).toBeTruthy();
    });
    it('should open deactivate dialog', () => {
      component.generalInfoForm.patchValue({
        deviceType: DEVICE_TYPES.PCMX
      });
      component.canDeactivate();
      expect(mockDialog.open).toHaveBeenCalled();
    });
  });
  it('should update form value on change profile selection', () => {
    component.form.patchValue({ profiles: PCM_DEVICE_PROFILES });
    component.generalInfoForm.patchValue({ deviceType: DEVICE_TYPES.PCMX });
    component.onChangeProfileSelection({ value: 'can', checked: true } as CpmProfileTypeChange);
    const duty = component.form.value.profiles.find((item: ProfileSelection) => item.value === 'duty');
    expect(duty.inactive).toBeFalse();
  });
  describe('create method', () => {
    it('should show validation message when longIdleThresholdSec control is invalid', fakeAsync(() => {
      component.form.patchValue({ longIdleThresholdSec: null });
      component.create('Active');
      tick(1);
      expect(mockMessageService.add).toHaveBeenCalled();
    }));
    it('should call shareDataService set data for RELOAD_CAN on create ', fakeAsync(() => {
      component.generalInfoForm.patchValue({ revision: { version: 'v1' } });
      component.profilesSetup = {
        profilesStepper: { previous: createSpy() } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component.profilesSetup = {
        profilesStepper: { next: createSpy() } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component.create('draft', 'back');
      tick(1);
      expect(mockSharedDataService.setData).toHaveBeenCalledWith(SHARED_DATA_EVENTS.RELOAD_CAN);
    }));

    it('should call previous if duty is not valid and active back is called on create ', fakeAsync(() => {
      component.generalInfoForm.patchValue({ deviceType: DEVICE_TYPES.CM1X });
      component.form.patchValue({ assignmentEntities: [{ id: '1', name: 'test' }] });
      component.profilesSetup = {
        profilesStepper: { previous: createSpy(), selectedIndex: 1 } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component.create('Draft', 'back');
      expect(component.profilesSetup.profilesStepper.previous).toHaveBeenCalled();
    }));

    it('should show error message when saveAs is Active and PCMX data is invalid', () => {
      component.generalInfoForm.patchValue({ deviceType: DEVICE_TYPES.PCMX });
      component.form.patchValue({ assignmentEntities: [{ id: '1', name: 'test' }] });
      fixture.detectChanges();
      component.create('Active');
      expect(mockMessageService.add).toHaveBeenCalled();
    });

    it('should show validation message when canParameters control is invalid', fakeAsync(() => {
      component.form.patchValue({ canParameters: [] });
      component.create('Active');
      tick(1);
      expect(mockMessageService.add).toHaveBeenCalled();
    }));

    it('should show validation message when canParameters control is invalid', fakeAsync(() => {
      component.form.patchValue({ canParameters: [] });
      component.create('Active');
      tick(1);
      expect(mockMessageService.add).toHaveBeenCalled();
    }));
  });
  describe('back method', () => {
    it('should go to the previous step', () => {
      const configurationStepperSpy = spyOn(component.configurationStepper, 'previous');
      component.back();
      expect(configurationStepperSpy).toHaveBeenCalled();
    });
    it('should go to profilesStepper previous step', () => {
      component.isProfilesSetup = true;
      component.profilesSetup = {
        profilesStepper: { previous: createSpy() } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component.back();
      expect(component.profilesSetup.profilesStepper.previous).toHaveBeenCalled();
    });
    it('should set isProfilesSetup to false', () => {
      component.isProfilesSetup = true;
      component.profilesSetup = {
        profilesStepper: { previous: createSpy(), selectedIndex: 0 } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component.back();
      expect(component.isProfilesSetup).toBe(false);
    });
  });
  it('onChangeStep method should change query params', () => {
    component.onChangeStep({ selectedStep: { label: 'General Information' } } as StepperSelectionEvent);
    expect(routerMock.navigate).toHaveBeenCalled();
  });
  it('should navigate to Select Profiles step on breadcrumbs click', () => {
    component.profilesSetupBreadcrumb.command!();
    expect(routerMock.navigate).toHaveBeenCalled();
  });
  describe('proceed method', () => {
    it('should open dialog and delete configuration on confirmation', () => {
      mockProfilesService.deleteConfiguration.and.returnValue(of(null));
      component.discard();

      expect(mockDialog.open).toHaveBeenCalled();

      expect(mockProfilesService.deleteConfiguration).toHaveBeenCalled();
      expect(routerMock.navigate).toHaveBeenCalledWith(['/configurations']);
    });

    it('should show validation message', () => {
      component.isProfilesSetup = false;
      component.configurationStepper = {
        selectedIndex: 1,
        next: createSpy()
      } as any;
      fixture.detectChanges();
      component.form.patchValue({ assignmentEntities: [], isUniversal: false });
      component.proceed();
      expect(component.generalInfoForm.valid).toBeFalse();
    });
    it('Selection index is 0 when universal flag is true', () => {
      component.configurationStepper = {
        selectedIndex: 0,
        next: createSpy()
      } as any;
      component.form.patchValue({ assignmentEntities: [] });
      component.generalInfoForm.patchValue({ isUniversal: true });
      fixture.detectChanges();
      component.proceed();
      expect(component.configurationStepper.selectedIndex).toEqual(0);
    });
  });
  it('should show message', fakeAsync(() => {
    component['showSuccessMessage']('create');
    tick(1000);
    expect(mockMessageService.add).toHaveBeenCalled();
  }));
  it('should accept conflict popup', () => {
    component['conflictPopupAccepted'](true);
    expect(component.isConflictCheckRequired).toBe(true);
  });

  it('should save general info successfully', () => {
    const mockConfigurationBody = { isUniversal: true } as ConfigurationBody;
    const mockConfiguration = { id: '1', revisions: ['rev1'] };
    mockProfilesService.createConfiguration.and.returnValue(of(mockConfiguration));
    spyOn(component.generalInfoForm, 'patchValue');
    spyOn(component.configurationStepper, 'next');
    component['saveGeneralInfo'](mockConfigurationBody, true);
    expect(component.saving).toBeFalse();
    expect(component.generalInfoForm.patchValue).toHaveBeenCalledWith({
      id: mockConfiguration.id,
      revision: mockConfiguration.revisions[0]
    });
    // expect(component['initGeneralInformationForm']).toEqual(mockConfigurationBody);
    if (component.generalInfoForm.value.isUniversal) {
      expect(component.configurationStepper.selectedIndex).toBe(3);
    } else {
      expect(component.configurationStepper.next).toHaveBeenCalled();
    }
  });
  it('should update general info successfully', () => {
    const mockConfigurationBody = { isUniversal: true } as ConfigurationBody;
    mockProfilesService.updateConfiguration.and.returnValue(of(null));
    spyOn(component.configurationStepper, 'next');
    component['updateGeneralInfo'](mockConfigurationBody, true);
    // expect(component['initGeneralInformationForm']).toEqual(mockConfigurationBody);
    expect(component.saving).toBeFalse();
    if (component.generalInfoForm.value.isUniversal) {
      expect(component.configurationStepper.selectedIndex).toBe(2);
    } else {
      expect(component.configurationStepper.next).toHaveBeenCalled();
    }
  });
  it('should update assignment entities successfully', () => {
    spyOn(component.configurationStepper, 'next');
    component['initialForm'] = component.form.value;
    component.form.patchValue({ assignmentEntities: [{ id: '1', name: 'test' }] });
    const mockConfigurationBody = {} as ConfigurationBody;
    component['updateAssignmentEntities'](mockConfigurationBody, true);
    expect(component.saving).toBeFalse();
  });
  describe('processSelectProfile', () => {
    it('should navigate to the next step when isProceed is true and profiles are not changed', () => {
      const profile: ProfileSelection = { value: 'profile', selected: true } as ProfileSelection;
      component['initForm'] = { profiles: [profile] } as any;
      component.form = { value: { profiles: [profile] } } as any;
      component.processSelectProfile(true);
      expect(component.isProfilesSetup).toBeTrue();
    });

    it('should add artifact if selected profile is true for new profile', () => {
      spyOn(component, 'removeArtifact' as keyof CreateProfilePage);
      spyOn(component, 'addArtifact' as keyof CreateProfilePage);

      const profile1: ProfileSelection = { value: 'profile1', selected: true } as ProfileSelection;
      const profile2: ProfileSelection = { value: 'profile2', selected: false } as ProfileSelection;
      const profile3: ProfileSelection = { value: 'profile2', selected: true } as ProfileSelection;
      component['initForm'] = { profiles: [profile1, profile2] } as any;
      component.form = { value: { profiles: [profile1, profile3] } } as any;

      component.processSelectProfile();

      expect(component['addArtifact']).toHaveBeenCalled();
    });

    it('should navigate to the selected profile path', () => {
      spyOn(component, 'removeArtifact' as keyof CreateProfilePage);
      spyOn(component, 'addArtifact' as keyof CreateProfilePage);

      const profile1: ProfileSelection = { value: 'profile1', selected: true } as ProfileSelection;
      const profile2: ProfileSelection = { value: 'profile2', selected: true } as ProfileSelection;
      component['initForm'] = { profiles: [profile1, profile2] } as any;
      component.form = { value: { profiles: [profile1, profile2] } } as any;
      component.processSelectProfile(true);
      expect(component.isProfilesSetup).toBeTrue();
    });

    it('should remove artifact if selected profile is false for new profile', () => {
      spyOn(component, 'removeArtifact' as keyof CreateProfilePage);
      spyOn(component, 'addArtifact' as keyof CreateProfilePage);

      const profile1: ProfileSelection = { value: 'profile1', selected: true } as ProfileSelection;
      const profile2: ProfileSelection = { value: 'profile2', selected: true } as ProfileSelection;
      const profile3: ProfileSelection = { value: 'profile2', selected: false } as ProfileSelection;
      component['initForm'] = { profiles: [profile1, profile2] } as any;
      component.form = { value: { profiles: [profile1, profile3] } } as any;

      component.processSelectProfile();

      expect(component['removeArtifact']).toHaveBeenCalled();
    });

    it('should addartifact call generateEmptyArtifacts', () => {
      const profile1: ProfileSelection = { value: 'profile1', selected: true, type: 'TELEMETRY' } as ProfileSelection;
      const profile2: ProfileSelection = { value: 'profile2', selected: true, type: 'DUTY' } as ProfileSelection;
      component['initForm'] = { profiles: [profile1] } as any;
      const profiles = [profile1, profile2];
      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'PCM_X', id: 'id1', revision: { version: 'v1' } },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_X' })
      } as any;
      component['addArtifact'](profiles, true);

      expect(mockProfilesService.generateEmptyArtifacts).toHaveBeenCalled();
    });

    it('should call reset and navigate if no profile change', () => {
      spyOn(component, 'resetForm' as keyof CreateProfilePage);

      const profile1: ProfileSelection = { value: 'profile1', selected: false } as ProfileSelection;
      const profile2: ProfileSelection = { value: 'profile1', selected: false } as ProfileSelection;
      component['initForm'] = { profiles: [profile1] } as any;
      component.form = { value: { profiles: [profile2] } } as any;

      component.processSelectProfile(false);

      expect(component['resetForm']).toHaveBeenCalled();
      expect(routerMock.navigate).toHaveBeenCalled();
    });
  });

  describe('processProductItems', () => {
    it('should navigate to step if form is universal', () => {
      component.generalInfoForm = { value: { isUniversal: true } } as any;
      spyOn(component.configurationStepper, 'next');
      component['processProductItems'](true);
      expect(component.configurationStepper.next).toHaveBeenCalled();
    });

    // it('should not navigate to step if form is not universal and assignmentEntities are equal', () => {
    //   component.generalInfoForm = { value: { isUniversal: false } } as any;
    //   component.form = { value: { assignmentEntities: [1, 2, 3] } } as any;
    //   spyOn(component.configurationStepper, 'next');
    //   component['initForm'] = { assignmentEntities: [1, 2, 3] } as any;
    //   component['processProductItems'](true);
    //   expect(component.configurationStepper.next).toHaveBeenCalled();
    // });

    // it('should validate product item if form is not universal and assignmentEntities are not equal', () => {
    //   component.generalInfoForm = { value: { isUniversal: false } } as any;
    //   component.form = { value: { assignmentEntities: [1, 2, 3] } } as any;
    //   component['initForm'] = { assignmentEntities: [4, 5, 6] } as any;
    //   spyOn(component, 'validateProductItem');
    //   component['processProductItems'](true);
    //   expect(component.validateProductItem).toHaveBeenCalled();
    // });
  });

  describe('removeArtifact', () => {
    it('should delete artifact and navigate to step if isProceed is true', () => {
      let deselectedProfiles = [{ type: 'type1' }] as ProfileSelection[];
      let selectedProfiles = [{ type: 'type2' }] as ProfileSelection[];
      const isProceed = true;
      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'PCM_X', id: 'id1', revision: { version: 'v1' } },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_X' })
      } as any;
      component.form = { value: { artifacts: [{ type: 'type1' }], profiles: [] }, patchValue: createSpy() } as any;
      component['removeArtifact'](deselectedProfiles, selectedProfiles, isProceed);
      expect(mockProfilesService.deleteArtifact).toHaveBeenCalled();
      expect(component.form.patchValue).toHaveBeenCalledWith({ artifacts: [] });

      component.profilesSetup = {
        profilesStepper: {
          previous: createSpy(),
          selectedIndex: 1,
          steps: ['step1', 'step2', 'step3']
        } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;

      deselectedProfiles = [{ type: 'artifactType', selected: false }] as any;
      selectedProfiles = [{ type: 'anotherType', selected: true }] as any;
      mockProfilesService.deleteArtifact.and.returnValue(throwError(new Error('Deletion failed')));

      component['removeArtifact'](deselectedProfiles, selectedProfiles, true);
      expect(mockProfilesService.deleteArtifact).toHaveBeenCalled();

      deselectedProfiles.forEach(profile => {
        expect(profile.selected).toBeTrue();
      });

      expect(component.form.patchValue).toHaveBeenCalledWith({
        profiles: [...selectedProfiles, ...deselectedProfiles]
      });
      expect(component.saving).toBeFalse();
    });
  });

  describe('onProfileStepperChanged', () => {
    it('should call create with "Draft" and "proceed" if activeIndex is 1 and saving is false', () => {
      component.create = createSpy();
      component.saving = false;
      component.onProfileStepperChanged(1);
      expect(component.create).toHaveBeenCalledWith('Draft', 'proceed');
    });

    it('should call create with "Draft" and "back" if activeIndex is 0 and saving is false', () => {
      component.create = createSpy();
      component.saving = false;
      component.onProfileStepperChanged(0);
      expect(component.create).toHaveBeenCalledWith('Draft', 'back');
    });

    it('should not call create if saving is true', () => {
      component.create = createSpy();
      component.saving = true;
      component.onProfileStepperChanged(1);
      expect(component.create).not.toHaveBeenCalled();
    });
  });

  describe('getArtifactId', () => {
    it('should return the id of the artifact with type CAN_DRIVER when deviceType is not PCMX', () => {
      component.generalInfoForm.patchValue({ deviceType: 'CM1X' });
      dummyArtifact[0].type = 'CAN';
      expect(getArtifactId(dummyArtifact, DEVICE_TYPES.CM1X, 'CAN')).toEqual('abc');
    });

    it('should return the id of the artifact with type CAN_DRIVER when deviceType is PCMR', () => {
      component.generalInfoForm.patchValue({ deviceType: DEVICE_TYPES.PCMR });
      dummyArtifact[0].type = 'CAN_DRIVER_SPN';
      expect(getArtifactId(dummyArtifact, DEVICE_TYPES.PCMR, 'CAN')).toEqual('abc');
    });

    it('should return the id of the artifact with type PF_DRIVER when deviceType is PCMX and type is signal', () => {
      component.generalInfoForm.patchValue({ deviceType: DEVICE_TYPES.PCMX });
      dummyArtifact[0].type = 'PF_DRIVER';
      expect(getArtifactId(dummyArtifact, DEVICE_TYPES.PCMX, 'SIGNAL')).toEqual('abc');
    });
  });

  describe('getCombinedParamListForGenerate', () => {
    it('should map metrics for PCMX complex parameters', () => {
      component.generalInfoForm.patchValue({ deviceType: DEVICE_TYPES.PCMX });

      component.form.patchValue({
        complexParameters: [
          {
            templateId: 1,
            metrics: [{ metricId: 'm1' }],
            familyCode: 'FAMILY_CODE',
            parameterGroup: 'PARAMETER_GROUP'
          },
          {
            templateId: 2,
            metrics: [{ metricId: 'm2' }],
            familyCode: 'FAMILY_CODE1',
            parameterGroup: 'PARAMETER_GROUP1'
          }
        ]
      });

      const data: any[] = [
        {
          parameterType: PARAMETERS_TYPES.complex,
          templateId: 1,
          metrics: [],
          familyCode: 'FAMILY_CODE',
          parameterGroup: 'PARAMETER_GROUP'
        },
        {
          parameterType: PARAMETERS_TYPES.complex,
          templateId: 2,
          metrics: [],
          familyCode: 'FAMILY_CODE1',
          parameterGroup: 'PARAMETER_GROUP1'
        }
      ];

      component.updateComplexParamAfterGenerate(data);

      expect(data[0].metrics).toEqual([{ metricId: 'm1' }]);
      expect(data[1].metrics).toEqual([{ metricId: 'm2' }]);
      expect(component.form.value.complexParameters).toEqual([
        {
          parameterType: PARAMETERS_TYPES.complex,
          templateId: 1,
          metrics: [{ metricId: 'm1' }],
          familyCode: 'FAMILY_CODE',
          parameterGroup: 'PARAMETER_GROUP'
        },
        {
          parameterType: PARAMETERS_TYPES.complex,
          templateId: 2,
          metrics: [{ metricId: 'm2' }],
          familyCode: 'FAMILY_CODE1',
          parameterGroup: 'PARAMETER_GROUP1'
        }
      ]);
    });
    it('should return a combined list of parameters with added artifactId', () => {
      dummyArtifact[0].type = 'CAN';
      component.form.patchValue({
        canParameters: [{ canId: 1, metrics: 'metrics', usedInTemplate: 'usedInTemplate' }],
        signalParameters: [{ canId: -1, metrics: 'metrics', usedInTemplate: 'usedInTemplate' }],
        complexParameters: [{ canId: 2, metrics: 'metrics', usedInTemplate: 'usedInTemplate' }],
        artifacts: dummyArtifact
      });
      fixture.detectChanges();

      const result: any[] = component.getCombinedParamListForGenerate();
      expect(result).toEqual([{ canId: 1, artifactId: 'abc' }, { artifactId: 'abc' }, { canId: 2, artifactId: 'abc' }]);
    });
  });

  it('should map operandA and operandB id if they have negative id', () => {
    component.form.patchValue({
      canParameters: [
        {
          canId: -1,
          templateId: 'template1',
          name: 'name1',
          parameterType: 'type1',
          familyCode: 'FAMILY_CODE',
          parameterGroup: 'PARAMETER_GROUP'
        }
      ],
      signalParameters: [
        {
          canId: -2,
          templateId: 'template2',
          name: 'name2',
          parameterType: 'type2',
          familyCode: 'FAMILY_CODE2',
          parameterGroup: 'PARAMETER_GROUP2'
        }
      ]
    });
    const complexParams = [
      {
        operandA: {
          id: -1,
          name: 'name1',
          parameterType: 'type1',
          familyCode: 'FAMILY_CODE',
          parameterGroup: 'PARAMETER_GROUP'
        },
        operandB: {
          id: -2,
          name: 'name2',
          parameterType: 'type2',
          familyCode: 'FAMILY_CODE2',
          parameterGroup: 'PARAMETER_GROUP2'
        }
      }
    ];
    const data = [
      {
        canId: 1,
        templateId: 'template1',
        name: 'name1',
        parameterType: 'type1',
        familyCode: 'FAMILY_CODE',
        parameterGroup: 'PARAMETER_GROUP'
      },
      {
        canId: 2,
        templateId: 'template2',
        name: 'name2',
        parameterType: 'type2',
        familyCode: 'FAMILY_COD2E',
        parameterGroup: 'PARAMETER_GROUP2'
      }
    ];
    component.mapComplexParamOperandId(complexParams as any, data as any);
    expect(complexParams[0].operandA.id).toEqual(1);
    expect(complexParams[0].operandB.id).toEqual(2);
  });

  it('should validate product item', () => {
    component.form.setControl('assignmentEntities', new UntypedFormControl([{ type: 'VIN' }]));
    component.validateProductItem([{ name: 'tt_1', livestreamMode: true, type: DEVICE_TYPES.PCMX }], [], [], true);

    expect(mockProfilesService.updateConfiguration).toHaveBeenCalled();
  });

  describe('processGeneralInformationDetail', () => {
    it('should validate the form and return if it is not valid', () => {
      spyOn(component, 'validateGeneralInfoForm');
      component.generalInfoForm = { valid: false } as any;
      component['processGeneralInformationDetail']();
      expect(component.validateGeneralInfoForm).toHaveBeenCalled();
    });

    it('should call proceed>processSelectProfile on selected index 2', () => {
      spyOn(component, 'processSelectProfile');
      component.configurationStepper = {
        selectedIndex: 2,
        next: createSpy()
      } as any;

      component.proceed();
      expect(component.processSelectProfile).toHaveBeenCalled();
    });

    it('should not proceed if form is invalid', () => {
      component.generalInfoForm.patchValue({ name: '' });
      component['processGeneralInformationDetail']();
      expect(component.saving).toBeFalse();
    });

    it('should save general info if id is empty', () => {
      spyOn<any>(component, 'saveGeneralInfo');
      component.generalInfoForm = {
        ...component.generalInfoForm,
        valid: true,
        value: { id: '', domain: DomainType.ag },
        patchValue: createSpy(),
        controls: component.generalInfoForm.controls,
        getRawValue: createSpy().and.returnValue({ name: '123', domain: DomainType.ag })
      } as any;
      component['processGeneralInformationDetail']();
      expect(component['saveGeneralInfo']).toHaveBeenCalled();
    });

    it('should update general info if form values have changed', () => {
      spyOn<any>(component, 'updateGeneralInfo');
      component.generalInfoForm = {
        ...component.generalInfoForm,
        valid: true,
        value: { id: '1', domain: DomainType.ag },
        patchValue: createSpy(),
        controls: component.generalInfoForm.controls,
        getRawValue: createSpy().and.returnValue({ name: 'newName', domain: DomainType.ag })
      } as any;

      // component['initGeneralInformationForm'] = { name: 'oldName' } as ConfigurationBody;
      component['processGeneralInformationDetail']();
      expect(component['updateGeneralInfo']).toHaveBeenCalled();
    });

    it('should move to the next step if form values have not changed and manualNext is true', () => {
      component.generalInfoForm = {
        valid: true,
        value: { id: '1', domain: DomainType.ag },
        patchValue: createSpy(),
        controls: component.generalInfoForm.controls,
        getRawValue: createSpy().and.returnValue({ name: 'sameName', domain: DomainType.ag })
      } as any;
      // component['initGeneralInformationForm'] = { name: 'sameName' } as ConfigurationBody;
      component.configurationStepper = { next: jasmine.createSpy() } as any;
      component['processGeneralInformationDetail'](true);
      expect(component.configurationStepper.next).toHaveBeenCalled();
    });
  });

  describe('resetForm', () => {
    it('should reset the form with initialForm', () => {
      component.initialForm = component.form.value;
      component['resetForm']();
      expect(component.form.value).toEqual(component.initialForm);
    });

    it('should reset the generalInfoForm with initialGeneralInfoForm', () => {
      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'OTHER' },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_X' })
      } as any;
      component.initialGeneralInfoForm = { name: 'initialGeneralInfoForm' };
      component['resetForm']();
      expect(component.generalInfoForm.reset).toHaveBeenCalledWith(component.initialGeneralInfoForm);
    });

    it('should set controls on resetForm', () => {
      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: DEVICE_TYPES.PCMX },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_X' })
      } as any;
      component['resetForm']();
      expect(component.generalInfoForm.reset).toHaveBeenCalledWith(component.initialGeneralInfoForm);
    });
  });

  it('should mark all controls (except longIdleThresholdSec) as touched and dirty on form validation', () => {
    const formGroup = component.form;
    const controlNames = Object.keys(formGroup.controls);

    component.validateForm();
    fixture.detectChanges();

    controlNames.forEach(controlName => {
      if (controlName === 'longIdleThresholdSec') {
        const control = formGroup.get(controlName);
        expect(control!.touched).toBeFalse();
        expect(control!.dirty).toBeFalse();
      }
    });
  });

  describe('updateAndCallArtifactsService', () => {
    it('should call handlePCMXandRIOTDevice from updateAndCallArtifactsService', () => {
      component.profilesSetup = {
        profilesStepper: { previous: createSpy(), selectedIndex: 0 } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'PCM_X', revision: { version: 'v1' } },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_X', id: 'id1', revision: { version: 'v1' } })
      } as any;

      component.form.patchValue(formData);

      component.updateAndCallArtifactsService(artifactsBody, activateRevisionBody);
      expect(mockParametersService.generateParametersBulk).toHaveBeenCalled();
    });
    it('should handle profile index 1 and call handleProfileIndexOne', () => {
      component.profilesSetup = {
        profilesStepper: { previous: createSpy(), selectedIndex: 1 } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component['handleProfileIndexOne'] = createSpy();
      component.updateAndCallArtifactsService(artifactsBody, activateRevisionBody);

      expect(component['handleProfileIndexOne']).toHaveBeenCalled();
    });

    it('should handle other profile indexes', () => {
      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'CM1X' },
        getRawValue: createSpy().and.returnValue({ deviceType: 'CM1X' })
      } as any;
      component.profilesSetup = {
        profilesStepper: { previous: createSpy(), selectedIndex: 0 } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component['handlePCMXandRIOTDevice'] = createSpy();
      component['handleOtherDevices'] = createSpy();

      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'CM1X' },
        getRawValue: createSpy().and.returnValue({ deviceType: 'CM1X' })
      } as any;
      component.updateAndCallArtifactsService(artifactsBody, activateRevisionBody);
      expect(component['handleOtherDevices']).toHaveBeenCalled();

      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'PCM_X' },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_X' })
      } as any;
      component.updateAndCallArtifactsService(artifactsBody, activateRevisionBody);
      expect(component['handlePCMXandRIOTDevice']).toHaveBeenCalled();

      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'PCM_RIOT' },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_RIOT' })
      } as any;

      component.updateAndCallArtifactsService(artifactsBody, activateRevisionBody);
      expect(component['handlePCMXandRIOTDevice']).toHaveBeenCalled();
    });

    it('should updateAndCallArtifactsService > handleProfileIndexOne', () => {
      component.profilesSetup = {
        profilesStepper: { previous: createSpy(), selectedIndex: 1 } as unknown as CnhStepsModule
      } as unknown as SetupProfileComponent;
      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'PCM_X' },
        getRawValue: createSpy().and.returnValue({ deviceType: 'PCM_X' })
      } as any;
      component['updateArtifactsForPcmxDevice'] = createSpy();
      component['updateArtifacts'] = createSpy();

      component.updateAndCallArtifactsService(artifactsBody, activateRevisionBody);
      expect(component['updateArtifactsForPcmxDevice']).toHaveBeenCalled();

      component.generalInfoForm = {
        reset: createSpy(),
        value: { deviceType: 'CM1X' },
        getRawValue: createSpy().and.returnValue({ deviceType: 'CM1X' })
      } as any;

      component.updateAndCallArtifactsService(artifactsBody, activateRevisionBody);
      expect(component['updateArtifacts']).toHaveBeenCalled();
    });
    it('should correctly identify added, updated, and removed entities', () => {
      component['initForm'] = {
        assignmentEntities: [
          { name: 'Product1', livestreamMode: true, type: 'TypeA' },
          { name: 'Product2', livestreamMode: false, type: 'TypeB' }
        ]
      } as any;

      component.form.patchValue({
        assignmentEntities: [
          { name: 'Product1', livestreamMode: false, type: 'TypeA' },
          { name: 'Product3', livestreamMode: true, type: 'TypeC' }
        ]
      });

      const expectedResult = {
        addedAssignmentEntities: [{ name: 'Product3', livestreamMode: true, type: 'TypeC' }],
        assignmentEntities: [{ name: 'Product1', livestreamMode: false, type: 'TypeA' }],
        removalAssignmentEntities: [{ name: 'Product2', livestreamMode: false, type: 'TypeB' }]
      };

      const result = component['getChangedAssignmentEntities']();

      expect(result.addedAssignmentEntities).toEqual(expectedResult.addedAssignmentEntities);
      expect(result.assignmentEntities).toEqual(expectedResult.assignmentEntities);
      expect(result.removalAssignmentEntities).toEqual(expectedResult.removalAssignmentEntities);
    });
  });

  describe('should patch form values', () => {
    it('should patch form values with can and signal parameters', () => {
      component.form.patchValue({
        signalParameters: [
          {
            id: -3,
            parameterType: 'SIGNAL',
            artifactId: '2',
            value: 'value2',
            familyCode: 'fam2',
            parameterGroup: 'grp2',
            metrics: 'metrics2'
          }
        ],
        complexParameters: [
          {
            id: -4,
            parameterType: 'COMPLEX',
            artifactId: '4',
            value: 'value4',
            familyCode: 'fam4',
            parameterGroup: 'grp4'
          }
        ]
      });

      const items = [
        {
          id: 11,
          parameterType: 'CAN',
          artifactId: '1',
          value: 'value1',
          familyCode: 'fam1',
          parameterGroup: 'grp1'
        },
        {
          id: 22,
          parameterType: 'SIGNAL',
          artifactId: '2',
          value: 'value2',
          familyCode: 'fam2',
          parameterGroup: 'grp2'
        },
        {
          id: 44,
          parameterType: 'COMPLEX',
          artifactId: '4',
          value: 'value4',
          familyCode: 'fam4',
          parameterGroup: 'grp4'
        }
      ] as any;

      component['patchFormValues'](items);

      expect(component.form.value.signalParameters).toEqual([
        {
          id: 22,
          parameterType: 'SIGNAL',
          artifactId: '2',
          value: 'value2',
          familyCode: 'fam2',
          parameterGroup: 'grp2',
          metrics: 'metrics2'
        }
      ]);
    });

    it('should patch form values without artifactId', () => {
      const items = [
        { parameterType: 'CAN', artifactId: '1', value: 'value1' },
        { parameterType: 'SIGNAL', artifactId: '2', value: 'value2' },
        { parameterType: 'CAN', artifactId: '3', value: 'value3' },
        { parameterType: 'other', artifactId: '4', value: 'value4' }
      ] as any;

      component['patchFormValuesWithoutArtifactId'](items);

      expect(component.form.value.canParameters).toEqual([
        { parameterType: 'CAN', value: 'value1' },
        { parameterType: 'CAN', value: 'value3' }
      ]);

      expect(component.form.value.signalParameters).toEqual([{ parameterType: 'SIGNAL', value: 'value2' }]);
    });
  });
  it('should call processSelectProfile when configurationStepper.selectedIndex is 2', () => {
    component.configurationStepper = {
      selectedIndex: 2
    } as any;
    spyOn(component, 'processSelectProfile');
    component.proceed(false);
    expect(component.processSelectProfile).toHaveBeenCalled();
  });

  it('should update queryParams and call proceed when onChangeStep is called', () => {
    const selectedStep = { label: 'Test Step' };
    const event = { selectedStep, previouslySelectedIndex: 0, selectedIndex: 1 } as StepperSelectionEvent;
    const proceedSpy = spyOn(component, 'proceed');
    component.onChangeStep(event);
    expect(component.queryParams).toEqual(toKebabCase(selectedStep.label));
    expect(proceedSpy).toHaveBeenCalledWith(false);
  });
  it('should mark all form controls as touched and dirty except longIdleThresholdSec', () => {
    component.validateForm();
    Object.entries(component.form.controls).forEach(([controlName, control]) => {
      if (controlName !== 'longIdleThresholdSec') {
        expect(control.touched).toBeTruthy();
        expect(control.dirty).toBeTruthy();
      } else {
        expect(control.touched).toBeFalsy();
        expect(control.dirty).toBeFalsy();
      }
    });
  });
});
