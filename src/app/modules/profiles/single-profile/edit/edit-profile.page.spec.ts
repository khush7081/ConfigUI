import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { MessageService } from '@cnh/design-system/api';
import { Artifact, GeneralConfiguration, ProfileSelection, RevisionBody } from '../../services/profiles.model';
import { EditProfilePage } from './edit-profile.page';
import { ProfilesService } from '../../services/profiles.service';
import createSpy = jasmine.createSpy;
import { SharedDataService } from '../../../../shared/services/shared-data/shared-data.service';
import { Parameter } from '../../../parameters/services/parameters.models';
import { ParametersService } from '../../../parameters/services/parameters.service';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CnhDialog, CnhStepsModule } from '@cnh/design-system';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { BUTTON_NAVIGATION_ORIGIN, DEVICE_TYPES, PCMX_DEVICE_PROFILES } from '@constants/profiles.constants';
import { CPMValidators } from 'src/app/shared/validators/validators';
import { PARAMETERS_TYPES, PROFILES_TYPES } from '@constants/general.constants';
import {
  getCanParametersIds,
  getSignalParametersIds,
  getComplexParametersIds,
  getArtifactId
} from '../../profiles-utils/profiles-utils';
import { CdkStepper } from '@angular/cdk/stepper';
import { SetupProfileComponent } from '../components/setup-profile/setup-profile.component';

describe('EditProfilePage', () => {
  let component: EditProfilePage;
  let fixture: ComponentFixture<EditProfilePage>;
  const routeMock = {
    snapshot: {
      params: {
        id: 2,
        version: 2,
        profile: 'all'
      }
    },
    params: {
      pipe: createSpy().and.returnValue({ subscribe: createSpy() })
    }
  };
  const routerMock = {
    url: '/profiles/edit',
    navigate: createSpy()
  };
  const mockParams: Parameter[] = [
    {
      id: 1,
      parameterType: 'can',
      displayName: 'Display1',
      domain: 'AG',
      profile: 'CP',
      confidential: false,
      offset: 0,
      resolution: 1,
      familyCode: 'ENG_LOAD',
      reportType: 'last',
      visibility: 'ALWAYS',
      unit: '',
      unitCode: '',
      min: 0,
      max: 0,
      samplingPeriod: 500,
      parameter: 'ValidationTemp1',
      samplingFrequency: 1
    },
    {
      id: 2,
      parameterType: 'complex',
      displayName: 'Display2',
      domain: 'AG',
      profile: 'CP',
      confidential: false,
      offset: 0,
      resolution: 1,
      familyCode: 'COMPLEX_LOGIC',
      reportType: 'last',
      visibility: 'ALWAYS',
      unit: '',
      unitCode: '',
      min: 0,
      max: 0,
      samplingPeriod: 500,
      parameter: 'ComplexTemp1',
      samplingFrequency: 1
    }
  ];
  const data = {
    configuration: {
      id: '1',
      assignmentEntities: ['123456789'],
      deviceType: DEVICE_TYPES.PCM
    },
    revision: {
      comment: '',
      artifacts: [
        {
          status: 'Active',
          type: 'CAN',
          id: '123'
        },
        {
          status: 'Active',
          type: 'DUTY'
        }
      ]
    },
    artifacts: {
      activatedAt: '01.01.01',
      status: 'Active',
      type: 'CAN',
      content: {
        canParameters: {
          lines: [
            {
              line: 0,
              parameters: [{ id: 1 }] as Parameter[]
            }
          ],
          signalParameters: [],
          complexParameters: []
        },
        canLines: []
      }
    }
  } as unknown as GeneralConfiguration;
  const mockProfilesService = {
    getConfigurationById: createSpy().and.returnValue(of(data.configuration)),
    getRevisionById: createSpy().and.returnValue(of(data.revision)),
    getArtifacts: createSpy().and.returnValue(of(data.artifacts)),
    updateProfile: createSpy().and.returnValue(of({})),
    updateRevision: createSpy().and.returnValue(of({})),
    createNewRevision: createSpy().and.returnValue(of({ version: 1 })),
    updateArtifacts: createSpy().and.returnValue(of({ version: 1 })),
    activateArtifacts: createSpy().and.returnValue(of({})),
    deleteArtifact: createSpy().and.returnValue(of({})),
    deleteMetricById: createSpy().and.returnValue(of({}))
  };
  const mockParametersService = {
    getParameters: createSpy().and.returnValue(
      of({
        items: [
          { id: 1, parameterType: 'CAN', line: 2 },
          { id: 2, parameterType: 'COMPLEX' }
        ]
      })
    ),
    deleteMetricByIds: createSpy().and.returnValue(of({})),
    generateParametersBulk: createSpy().and.returnValue(of({ parameters: [mockParams] }))
  };
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };
  const mockMessageService = {
    add: createSpy()
  };
  const mockSharedDataService = {
    data$: of('test'),
    unsubscribe: createSpy(),
    setData: createSpy(),
    getErrorStatusObservable: createSpy().and.returnValue(of(true))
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

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of([{ id: 1, name: 'Test' }])
    }),
    closeAll: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditProfilePage],
      imports: [CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ProfilesService, useValue: mockProfilesService },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: ActivatedRoute, useValue: routeMock },
        { provide: Router, useValue: routerMock },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: SharedDataService, useValue: mockSharedDataService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: CnhDialog, useValue: mockDialog }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditProfilePage);
    component = fixture.componentInstance;
    component.currentVersion = 1;
    component.configId = '1234567890';
    component.configurationData = data;
    component.form = new UntypedFormGroup({
      comment: new UntypedFormControl('', [Validators.required]),
      signalParameters: new UntypedFormControl([]),
      complexParameters: new UntypedFormControl([]),
      gps: new UntypedFormControl([]),
      canParameters: new UntypedFormControl([], [Validators.required]),
      lines: new UntypedFormControl([]),
      duties: new UntypedFormControl({}),
      dutyTree: new UntypedFormControl(null, [CPMValidators.completedTree, Validators.required]),
      profiles: new UntypedFormControl([]),
      longIdleThresholdSec: new UntypedFormControl(null, [Validators.required])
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

  it('should open comment modal', () => {
    component.form.patchValue({ canParameters: [{ id: 1, line: 0 }] });
    component.save('Draft');
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should close comment modal, if comment is added', () => {
    component.updateComment('Test');
    expect(mockDialog.closeAll).toHaveBeenCalled();

    const response = component.updateComment('');
    expect(response).toBeUndefined();
  });

  describe('canDeactivate method', () => {
    it('should return true', () => {
      expect(component.canDeactivate()).toBeTruthy();
    });

    it('should show confirmation dialog', async () => {
      component['initialForm'] = {};
      component.configurationData = {
        configuration: {
          deviceType: DEVICE_TYPES.PCMX
        },
        artifacts: {
          duty: { type: 'Duty' }
        }
      } as any;
      await component.canDeactivate();
      expect(mockDialog.open).toHaveBeenCalled();
    });
  });

  it('should show validation message when longIdleThresholdSec control is invalid', fakeAsync(() => {
    component.form.patchValue({ longIdleThresholdSec: null });
    component.configurationData = {
      configuration: {
        deviceType: DEVICE_TYPES.PCM,
        assignmentEntities: ['123456789']
      },
      artifacts: {
        duty: { type: 'Duty' }
      }
    } as any;
    component.profilesSetupRef = {
      profilesStepper: {
        selectedIndex: 1,
        steps: [],
        previous: createSpy()
      }
    } as any;
    component['showErrorMessage'] = createSpy();
    component.save('Active');
    tick(1);
    expect(component['showErrorMessage']).toHaveBeenCalled();
  }));

  it('should show validation message when canParameters control is invalid', fakeAsync(() => {
    component.form.patchValue({ canParameters: [] });
    component.generalInfoForm.patchValue({ deviceType: 'PCM' });
    component.readonlyMode = false;
    component.profilesSetupRef = {
      profilesStepper: {
        previous: createSpy()
      }
    } as any;
    component.save('Active');
    tick(1);
    expect(mockMessageService.add).toHaveBeenCalled();

    component.profilesSetupRef = {
      profilesStepper: {
        selectedIndex: 1,
        steps: []
      }
    } as any;
    component.form.patchValue({ dutyTree: [] });
    component.generalInfoForm.patchValue({ deviceType: 'PCM_X' });
    component.profilesSetupRef = {
      profilesStepper: {
        previous: createSpy()
      }
    } as any;
    component.save('Active');
    tick(1);
    expect(mockMessageService.add).toHaveBeenCalled();

    component.readonlyMode = false;
    component['hasPendingRevision'] = true;
    component.save('Active');
    tick(1);
    expect(mockMessageService.add).toHaveBeenCalled();

    component.configurationData = {
      configuration: {
        deviceType: DEVICE_TYPES.PCMX
      }
    } as any;
    component.readonlyMode = false;
    component['hasPendingRevision'] = false;
    component.save('Active');
    tick(1);
    expect(mockMessageService.add).toHaveBeenCalled();
  }));

  it('should get data on init', fakeAsync(() => {
    component.currentVersion = 1;
    component['getData']();
    tick(1);
    expect(component.isLoading).toBeFalse();
  }));

  it('should go to the previous step', () => {
    component.profilesSetupRef = {
      profilesStepper: {
        previous: createSpy()
      }
    } as any;
    component.back();
    expect(component.profilesSetupRef.profilesStepper.previous).toHaveBeenCalled();
  });

  it('should go to the next step', () => {
    component.profilesSetupRef = {
      profilesStepper: {
        next: createSpy()
      }
    } as any;

    component.form.patchValue({
      canParameters: [{ id: 1, line: 0 }]
    });

    component.setPreviousForm();
    component.save('Draft', 'proceed');
    expect(component.profilesSetupRef.profilesStepper.next).toHaveBeenCalled();
  });

  describe('updateAndCallArtifactsService', () => {
    it('should update revision and artifacts for CM1X CAN profile with complex parameters', fakeAsync(() => {
      const revisionBody: RevisionBody = {
        comment: 'null',
        isVisibleOnUI: true
      };

      const profileConfig = {
        updateCan: true,
        updateDuty: true,
        activateCan: false,
        activateArtifactsList: ['CAN', 'DUTY']
      };

      const artifactContent = {
        schema_version: '1.0',
        profileName: 'test-111-update',
        tag: 'CM1X',
        description: 'test',
        revision: '11',
        isUniversal: false,
        models: ['TestMantasha'],
        faultCatalog: '',
        minSoftwareVersion: ''
      };
      component.currentVersion = 10;

      component.configurationData = {
        configuration: {
          id: '1',
          assignmentEntities: ['123456789'],
          deviceType: DEVICE_TYPES.CM1X
        },
        revision: {
          comment: '',
          artifacts: [
            {
              status: 'Active',
              type: 'CAN',
              id: '123'
            },
            {
              status: 'Active',
              type: 'DUTY'
            }
          ]
        },
        artifacts: {
          activatedAt: '01.01.01',
          status: 'Active',
          type: 'CAN',
          content: {
            canParameters: {
              lines: [
                {
                  line: 0,
                  parameters: [{ id: 1 }] as Parameter[]
                }
              ],
              signalParameters: [],
              complexParameters: []
            },
            canLines: []
          }
        }
      } as unknown as GeneralConfiguration;

      // Set up mocked form with edited CAN and complex params
      component.form.patchValue({
        canParameters: [{ isEdited: true, parameterType: 'can', canId: -1 }],
        complexParameters: [{ isEdited: true, parameterType: 'complex' }],
        signalParameters: [],
        dutyTree: [],
        duties: {},
        lines: [
          {
            line: 0,
            parameters: [{ id: 1 }] as Parameter[]
          }
        ]
      });

      spyOn(component, 'getCombinedParamListForGenerate').and.callThrough();
      spyOn(component as any, 'updateRevision').and.callThrough();

      spyOn(component as any, 'updateArtifacts').and.returnValue(of({ success: true }));
      spyOn(component as any, 'mapComplexParamOperandId').and.stub();
      spyOn(component as any, 'updateCanAndSignalWithBulkResp').and.stub();
      spyOn(component as any, 'updateComplexParamAfterGenerate').and.stub();

      const result$ = component.updateAndCallArtifactsService(revisionBody, profileConfig, artifactContent);
      result$.subscribe(res => {
        expect(res).toEqual({ success: true });
        expect(mockParametersService.generateParametersBulk).toHaveBeenCalled();
        expect((component as any).updateArtifacts).toHaveBeenCalled();
      });

      tick();
    }));

    it('should skip parameter generation and call updateArtifactsForPcmxDevice when selectedProfileIndex is 1 and device is PCMX', fakeAsync(() => {
      component.currentVersion = 10;

      component.configurationData = {
        configuration: {
          id: '1',
          assignmentEntities: ['123456789'],
          deviceType: DEVICE_TYPES.PCMX
        },
        revision: {
          comment: '',
          artifacts: [
            {
              status: 'Active',
              type: 'CAN',
              id: '123'
            },
            {
              status: 'Active',
              type: 'DUTY'
            }
          ]
        },
        artifacts: {
          activatedAt: '01.01.01',
          status: 'Active',
          type: 'CAN',
          content: {
            canParameters: {
              lines: [
                {
                  line: 0,
                  parameters: [{ id: 1 }] as Parameter[]
                }
              ],
              signalParameters: [],
              complexParameters: []
            },
            canLines: []
          }
        }
      } as unknown as GeneralConfiguration;
      component.configurationData = {
        configuration: { id: '123', deviceType: DEVICE_TYPES.PCMX },
        revision: { artifacts: [] },
        artifacts: {} as any
      } as unknown as GeneralConfiguration;

      spyOnProperty(component, 'selectedProfileIndex', 'get').and.returnValue(1);
      spyOnProperty(component, 'isPCMXOrPCMRDevice', 'get').and.returnValue(true);
      spyOn(component as any, 'updateRevision').and.returnValue(of({}));
      spyOn(component as any, 'updateArtifactsForPcmxDevice').and.returnValue(of({ success: true }));

      const result$ = component.updateAndCallArtifactsService(
        { comment: 'test', isVisibleOnUI: true },
        {},
        {
          schema_version: '1.0',
          profileName: 'test',
          tag: 'PCMX',
          description: 'test',
          revision: '10',
          isUniversal: false,
          models: ['X'],
          faultCatalog: '',
          minSoftwareVersion: ''
        }
      );

      result$.subscribe(res => {
        expect(res).toEqual({ success: true });
        expect((component as any).updateArtifactsForPcmxDevice).toHaveBeenCalled();
      });

      tick();
    }));

    it('should skip second generateParametersBulk call if no complex parameters and not PCMX', fakeAsync(() => {
      component.currentVersion = 5;
      component.configId = 'cfg-001';
      component.configurationData = {
        configuration: { id: 'cfg-001', deviceType: DEVICE_TYPES.PCM },
        revision: { artifacts: [] },
        artifacts: {} as any
      } as unknown as GeneralConfiguration;
      component.form.patchValue({
        canParameters: [{ isEdited: true, parameterType: 'can', canId: -1 }],
        complexParameters: [],
        signalParameters: [],
        dutyTree: [],
        duties: {}
      });

      spyOnProperty(component, 'selectedProfileIndex', 'get').and.returnValue(0);
      spyOnProperty(component, 'isPCMXOrPCMRDevice', 'get').and.returnValue(false);

      spyOn(component, 'getCombinedParamListForGenerate').and.returnValue([
        { ...mockParams[0], parameterType: 'can', isEdited: true }
      ]);
      spyOn(component as any, 'updateRevision').and.returnValue(of({}));
      spyOn(component as any, 'updateArtifacts').and.returnValue(of({ status: 'done' }));
      spyOn(component as any, 'mapComplexParamOperandId').and.stub();
      spyOn(component as any, 'updateCanAndSignalWithBulkResp').and.stub();
      spyOn(component as any, 'updateComplexParamAfterGenerate').and.stub();

      const result$ = component.updateAndCallArtifactsService(
        { comment: '', isVisibleOnUI: true },
        {
          updateCan: true,
          updateDuty: true,
          activateCan: false,
          activateArtifactsList: ['CAN', 'DUTY']
        },
        {
          schema_version: '1.0',
          profileName: 'test',
          tag: 'PCM',
          description: 'test',
          revision: '5',
          isUniversal: false,
          models: [],
          faultCatalog: '',
          minSoftwareVersion: ''
        }
      );

      result$.subscribe(res => {
        expect(res.status).toEqual('done');
        expect(mockParametersService.generateParametersBulk).toHaveBeenCalled();
      });

      tick();
    }));
  });

  it('should move the stepper forward if in readonly mode and origin is proceed', () => {
    component.saving = false;
    component.readonlyMode = true;
    component.profilesSetupRef = {
      profilesStepper: { previous: createSpy() as unknown as CdkStepper } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;
    component.profilesSetupRef = {
      profilesStepper: { next: createSpy() as unknown as CdkStepper } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;

    component.onProfileStepperChanged(1);

    component.save('Draft', BUTTON_NAVIGATION_ORIGIN.proceed);

    expect(component.profilesSetupRef.profilesStepper.next).toHaveBeenCalled();
  });

  it('should move the stepper backward if in readonly mode and origin is not proceed', () => {
    component.readonlyMode = true;

    component.saving = false;
    component.profilesSetupRef = {
      profilesStepper: { previous: createSpy() as unknown as CdkStepper } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;
    component.onProfileStepperChanged(0);

    component.save('Draft', BUTTON_NAVIGATION_ORIGIN.back);
    expect(component.profilesSetupRef.profilesStepper.previous).toHaveBeenCalled();
  });

  it('should call saveRevision when origin is proceed', () => {
    spyOn(component as any, 'saveRevision').and.callThrough();

    component.readonlyMode = false;
    component.profilesSetupRef = {
      profilesStepper: { previous: createSpy() as unknown as CdkStepper } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;
    component.saving = false;
    spyOn(component as any, 'validateFormOnSave').and.returnValue(true);
    spyOn(component as any, 'isValidStepperChanged').and.returnValue(true);
    component.onProfileStepperChanged(1);

    component.save('Draft', BUTTON_NAVIGATION_ORIGIN.proceed);
    expect(component['saveRevision']).toHaveBeenCalledWith('Draft', 'proceed');
  });

  it('should call saveRevision when origin is back', () => {
    spyOn(component as any, 'saveRevision').and.callThrough();

    component.saving = false;

    component.readonlyMode = false;
    component.profilesSetupRef = {
      profilesStepper: { previous: createSpy() as unknown as CdkStepper } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;
    component.profilesSetupRef = {
      profilesStepper: { next: createSpy() as unknown as CdkStepper } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;
    component.saving = false;
    spyOn(component as any, 'validateFormOnSave').and.returnValue(true);
    spyOn(component as any, 'isValidStepperChanged').and.returnValue(true);

    component.onProfileStepperChanged(0);

    component.save('Draft', BUTTON_NAVIGATION_ORIGIN.back);
    expect(component['saveRevision']).toHaveBeenCalledWith('Draft', 'back');
  });

  it('should call validateFormsave when dutyTree invalid', () => {
    spyOn(component as any, 'validateFormOnSave').and.callThrough();

    component.saving = false;
    component.readonlyMode = false;

    component.profilesSetupRef = {
      profilesStepper: { previous: createSpy() as unknown as CdkStepper, selectedIndex: 1 } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;

    spyOn(component as any, 'isPCMXOrPCMRDevice').and.returnValue(true);
    component.form.patchValue({ dutyTree: null });
    component.form.controls.dutyTree.setErrors({ required: true });

    component.save('Active', BUTTON_NAVIGATION_ORIGIN.back);

    expect(component['validateFormOnSave']).toHaveBeenCalledWith();
  });

  it('should not call deleteMetricByIds if initialMetrics is empty', () => {
    component.readonlyMode = false;
    component.profilesSetupRef = {
      profilesStepper: { next: createSpy() as unknown as CdkStepper, selectedIndex: 1 } as unknown as CnhStepsModule
    } as unknown as SetupProfileComponent;

    spyOnProperty(component, 'isRiotDevice', 'get').and.returnValue(true);
    component.initialMetrics = [];
    spyOn(component, 'generateMetricsForRIOT').and.returnValue([
      {
        name: 'metric1',
        device: 'Device1',
        resource: 'Resource1',
        window: 10,
        function: 'avg',
        metricName: 'Metric1',
        category: 'Category1',
        canId: 'CAN1',
        parameterId: 'Param1',
        configurationId: 'Config1',
        revision: 'Rev1',
        artifactId: 'Artifact1',
        createdAt: new Date(),
        createdBy: null,
        updatedAt: new Date(),
        updatedBy: null
      }
    ]);
    spyOn(component as any, 'validateFormOnSave').and.returnValue(true);
    spyOn(component as any, 'isValidStepperChanged').and.returnValue(true);

    // Call save method, which should trigger deletedMetrics if conditions are met
    spyOn(component as any, 'saveRevision').and.callThrough();
    component.save('Active', BUTTON_NAVIGATION_ORIGIN.back);
    spyOn(component as any, 'isPCMXOrPCMRDevice').and.returnValue(true);

    component['updateRevision']({ comment: 'abc' });
    expect(mockProfilesService.updateRevision).toHaveBeenCalled();

    // Ensure deleteMetricByIds is NOT called since initialMetrics is empty
    expect(mockParametersService.deleteMetricByIds).not.toHaveBeenCalled();

    expect(mockParametersService.deleteMetricByIds).not.toHaveBeenCalled();
  });

  it('should update revision', () => {
    component.form.get('profiles')?.patchValue(PCMX_DEVICE_PROFILES);

    component['updateRevision']({ comment: 'abc' });
    expect(mockProfilesService.updateRevision).toHaveBeenCalled();

    component['updateRevision']({ comment: '' });
    expect(mockProfilesService.updateRevision).toHaveBeenCalled();
  });

  it('should generate metrics for RIOT device', () => {
    // Setup form values for metrics
    component.form.patchValue({
      canParameters: [
        {
          id: 1,
          parameterType: PARAMETERS_TYPES.can,
          parameterGroup: 'GroupA',
          familyCode: 'FamilyA',
          canId: 'CAN1',
          metrics: {
            data: [
              {
                name: 'metric1',
                window: 10,
                function: 'avg',
                metricName: 'Metric1',
                artifactId: 'artifact1'
              }
            ]
          }
        }
      ],
      signalParameters: [],
      complexParameters: [],
      gps: []
    });

    component.configurationData = {
      configuration: { deviceType: DEVICE_TYPES.PCMR },
      revision: { artifacts: [{ type: PROFILES_TYPES.metrics, id: 'artifact1' }] }
    } as any;
    component.configId = 'config123';
    component.currentVersion = 5;

    const metrics = component.generateMetricsForRIOT();
    expect(metrics.length).toBe(1);
    expect(metrics[0]).toEqual(
      jasmine.objectContaining({
        name: 'metric1',
        device: 'GroupA',
        resource: 'FamilyA',
        window: 10,
        function: 'avg',
        metricName: 'Metric1',
        category: 'GroupA',
        canId: 'CAN1',
        parameterId: 1,
        configurationId: 'config123',
        revision: '5',
        artifactId: 'artifact1',
        createdBy: null,
        updatedBy: null
      })
    );
  });

  it('should show message', fakeAsync(() => {
    component['showSuccessMessage']('');
    tick(1000);
    expect(mockMessageService.add).toHaveBeenCalled();
  }));

  it('should reset form', fakeAsync(() => {
    component.configurationData = data;
    component['initialForm'] = {
      comment: '',
      signalParameters: [],
      complexParameters: [],
      gps: [],
      canParameters: [],
      lines: [],
      duties: [],
      dutyTree: [],
      profiles: [],
      longIdleThresholdSec: []
    };
    fixture.detectChanges();
    tick(1);
    component['resetForm']();
    expect(component.form.value).toEqual(component['initialForm']);
  }));

  it('should map operand ids correctly based on templateId', () => {
    component.form.patchValue({
      canParameters: [
        { id: 1, canId: -1, templateId: 101, familyCode: 'FAMILY_CODE', parameterGroup: 'PARAMETER_GROUP' },
        { id: 2, canId: -2, templateId: 102, familyCode: 'FAMILY_CODE2', parameterGroup: 'PARAMETER_GROUP2' }
      ],
      signalParameters: []
    });

    // parameters: [{ id: 1 }] as Parameter[]

    const filteredComplexParams = [
      {
        id: 3,
        canId: 3,
        operandA: { id: -1, canId: -1, familyCode: 'FAMILY_CODE', parameterGroup: 'PARAMETER_GROUP' },
        operandB: { id: -2, canId: -2, familyCode: 'FAMILY_CODE2', parameterGroup: 'PARAMETER_GROUP2' }
      }
    ] as any[];

    const paramData = [
      { id: 4, canId: 10, templateId: 101, familyCode: 'FAMILY_CODE', parameterGroup: 'PARAMETER_GROUP' },
      { id: 5, canId: 20, templateId: 102, familyCode: 'FAMILY_CODE2', parameterGroup: 'PARAMETER_GROUP2' }
    ] as any[];

    component.mapComplexParamOperandId(filteredComplexParams, paramData);

    expect(filteredComplexParams[0].operandA.id).toBe(10);
    expect(filteredComplexParams[0].operandB.id).toBe(20);
  });

  it('should update complex parameters when isPCMXOrPCMRDevice is true and metrics are found', () => {
    component.form.patchValue({
      complexParameters: [
        { parameterType: PARAMETERS_TYPES.complex, familyCode: 'A', parameterGroup: 'Group1', metrics: ['Metric1'] }
      ]
    });
    component.configurationData = {
      configuration: {
        deviceType: DEVICE_TYPES.PCMX
      }
    } as any;

    const data1 = [
      { parameterType: PARAMETERS_TYPES.complex, familyCode: 'B', parameterGroup: 'Group2', metrics: ['Metric2'] }
    ] as any;

    component.updateComplexParamAfterGenerate(data1);

    expect(component.form.value.complexParameters).toEqual([
      { parameterType: PARAMETERS_TYPES.complex, familyCode: 'A', parameterGroup: 'Group1', metrics: ['Metric1'] },
      { parameterType: PARAMETERS_TYPES.complex, familyCode: 'B', parameterGroup: 'Group2', metrics: ['Metric2'] }
    ]);
  });

  it('should save as draft on proceeding to Step 2 (index 1)', () => {
    const saveSpy = spyOn(component, 'save');
    component.saving = false;
    component.onProfileStepperChanged(1);

    expect(saveSpy).toHaveBeenCalledWith('Draft', BUTTON_NAVIGATION_ORIGIN.proceed);
  });

  it('should save as draft on going back to Step 1 (index 0)', () => {
    const saveSpy = spyOn(component, 'save');
    component.saving = false;
    component.onProfileStepperChanged(0);

    expect(saveSpy).toHaveBeenCalledWith('Draft', BUTTON_NAVIGATION_ORIGIN.back);
  });

  describe('getParamIdsFromArtifacts', () => {
    it('should return all parameter IDs for PCMX or PCMR devices', () => {
      const pcmxArtifacts = {
        can_driver_spn: {
          content: {
            configs: {
              configurationBody: {
                devices: []
              }
            }
          }
        },
        pf_driver: {
          content: {
            configs: {
              'pf-driver': {
                profiles: []
              }
            }
          }
        },
        complex: {
          content: {
            configs: {
              complex: {
                Params: []
              }
            }
          }
        }
      };
      component.configurationData = {
        configuration: {
          deviceType: DEVICE_TYPES.PCMX
        }
      } as any;

      let result = component.getParamIdsFromArtifacts(pcmxArtifacts);

      let expectedCanIds = getCanParametersIds(
        pcmxArtifacts.can_driver_spn?.content.configs.configurationBody?.devices || []
      );
      let expectedSignalIds = getSignalParametersIds(
        pcmxArtifacts.pf_driver?.content.configs['pf-driver']?.profiles || []
      );
      let expectedComplexIds = getComplexParametersIds(pcmxArtifacts.complex?.content.configs.complex?.Params || []);
      let expectedIds = [...expectedCanIds, ...expectedSignalIds, ...expectedComplexIds];

      expect(result).toEqual(expectedIds);

      component.configurationData = {
        configuration: {
          deviceType: DEVICE_TYPES.PCMR
        }
      } as any;

      result = component.getParamIdsFromArtifacts(pcmxArtifacts);

      expectedCanIds = getCanParametersIds(
        pcmxArtifacts.can_driver_spn?.content.configs.configurationBody?.devices || []
      );
      expectedSignalIds = getSignalParametersIds(pcmxArtifacts.pf_driver?.content.configs['pf-driver']?.profiles || []);
      expectedComplexIds = getComplexParametersIds(pcmxArtifacts.complex?.content.configs.complex?.Params || []);
      expectedIds = [...expectedCanIds, ...expectedSignalIds, ...expectedComplexIds];

      expect(result).toEqual(expectedIds);
    });

    it('should return all parameter IDs for non-PCMX/PCMR devices', () => {
      const nonPcmxArtifacts = {
        can: {
          content: {
            canParameters: {
              lines: [
                { line: 1, parameters: [{ id: 1 }, { id: 2 }] },
                { line: 2, parameters: [{ id: 3 }] }
              ],
              signalParameters: [{ id: 4 }, { id: 5 }],
              complexParameters: [{ id: 6 }, { id: 7 }]
            }
          }
        }
      };

      component.configurationData = {
        configuration: {
          deviceType: DEVICE_TYPES.PCM
        }
      } as any;

      const result = component.getParamIdsFromArtifacts(nonPcmxArtifacts);

      const expectedCanIds = nonPcmxArtifacts.can.content.canParameters.lines.flatMap(line =>
        line.parameters.map(param => param.id)
      );
      const expectedSignalIds = nonPcmxArtifacts.can.content.canParameters.signalParameters.map(({ id }) => id);
      const expectedComplexIds = nonPcmxArtifacts.can.content.canParameters.complexParameters.map(({ id }) => id);
      const expectedIds = [...expectedCanIds, ...expectedSignalIds, ...expectedComplexIds];

      expect(result).toEqual(expectedIds);
    });
  });

  describe('getArtifactId', () => {
    it('should return the id of the artifact with type CAN_DRIVER when deviceType is not PCMX', () => {
      dummyArtifact[0].type = 'CAN';

      expect(getArtifactId(dummyArtifact, DEVICE_TYPES.CM1X, 'CAN')).toEqual('abc');
    });

    it('should return the id of the artifact with type CAN_DRIVER when deviceType is PCMR', () => {
      dummyArtifact[0].type = 'CAN_DRIVER_SPN';

      expect(getArtifactId(dummyArtifact, DEVICE_TYPES.PCMR, 'CAN')).toEqual('abc');
    });

    it('should return the id of the artifact with type PF_DRIVER when deviceType is PCMX and type is signal', () => {
      dummyArtifact[0].type = 'PF_DRIVER';

      expect(getArtifactId(dummyArtifact, DEVICE_TYPES.PCMX, 'SIGNAL')).toEqual('abc');
    });
  });

  describe('activateProfiles', () => {
    it('should activate telemetry profiles for PCMX devices', () => {
      const body = {} as any;
      component.configurationData = {
        configuration: {
          deviceType: DEVICE_TYPES.PCMX
        }
      } as any;
      const profile: ProfileSelection[] = [
        { type: PROFILES_TYPES.telemetry, profileTypesForActivationCall: ['CAN_DRIVER', 'PF_DRIVER'], selected: true }
      ] as ProfileSelection[];

      component.form = { value: { profiles: profile } } as any;
      const expectedArtifactTypes = ['CAN_DRIVER', 'PF_DRIVER', PROFILES_TYPES.gateway];

      component['activateProfiles'](body);

      expect(mockProfilesService.activateArtifacts).toHaveBeenCalledWith(
        jasmine.objectContaining({
          artifactTypes: expectedArtifactTypes
        })
      );
    });

    it('should activate metrics profiles for PCMR devices', () => {
      const body = {} as any;

      component.configurationData = {
        configuration: {
          deviceType: DEVICE_TYPES.PCMR
        }
      } as any;
      const profile: ProfileSelection[] = [
        {
          type: PROFILES_TYPES.metrics,
          profileTypesForActivationCall: ['CAN_DRIVER_SPN', 'PF_DRIVER'],
          selected: true
        },
        { type: PROFILES_TYPES.duty, profileTypes: ['DUTY'], selected: true }
      ] as ProfileSelection[];

      component.form = { value: { profiles: profile } } as any;
      const expectedArtifactTypes = ['CAN_DRIVER_SPN', 'PF_DRIVER', 'DUTY'];

      component['activateProfiles'](body);

      expect(mockProfilesService.activateArtifacts).toHaveBeenCalledWith(
        jasmine.objectContaining({
          artifactTypes: expectedArtifactTypes
        })
      );
    });

    it('should activate profile for non PCMX and PCMR devices', () => {
      const body = {} as any;
      component.configurationData = {
        configuration: {
          deviceType: DEVICE_TYPES.PCM
        },
        artifacts: {
          can: { type: 'CAN' },
          duty: { type: 'DUTY' },
          mh: { type: 'MH' }
        }
      } as any;
      let expectedArtifactTypes = ['CAN', 'DUTY', 'MH', 'GATEWAY_LOSSLESS', 'GATEWAY_CLOCK'];
      component.form.patchValue({
        canParameters: [{ mhVisible: true }]
      });

      component['activateProfiles'](body);

      expect(mockProfilesService.activateArtifacts).toHaveBeenCalledWith(
        jasmine.objectContaining({
          artifactTypes: expectedArtifactTypes
        })
      );
    });
  });
});
