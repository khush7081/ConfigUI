import { CommonModule } from '@angular/common';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { MessageService } from '@cnh/design-system/api';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import {
  CnhDialogModule,
  CnhDialogSize,
  DIALOG_DATA,
  DialogRef,
  CnhDialog
} from '@cnh/design-system/kit/components/dialog';
import { CnhStepsModule } from '@cnh/design-system/kit/components/steps';
import { of } from 'rxjs';
import { ProfilesService } from '../../../services/profiles.service';
import { EditProfileModalComponent } from './edit-profile-modal.component';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import createSpy = jasmine.createSpy;
import { IconsRegistry } from '@cnh/design-system/icons';
import { PRODUCT_ITEM_TYPES, PROFILES_TYPES } from '@constants/general.constants';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { Router } from '@angular/router';
import { StepperSelectionEvent } from '@angular/cdk/stepper';

describe('EditProfileModalComponent', () => {
  let component: EditProfileModalComponent;
  let fixture: ComponentFixture<EditProfileModalComponent>;
  const assignmentEntitiesForm = {
    validateForm: createSpy('validatefrom'),
    valid: true,
    getRawValue: createSpy().and.returnValue({
      description: '',
      assignmentEntities: ['CM1X'],
      faultCatalog: '',
      name: 'test123345'
    }),
    value: {
      assignmentEntities: [{ name: 'texh1', type: 'TECH_TYPE', livestreamMode: false }]
    }
  } as any;
  const initialAssignmentEntitiesForm = {
    assignmentEntities: [{ name: 'texh1', type: 'TECH_TYPE', livestreamMode: false }]
  };
  const generalInformationForm = {
    validateForm: createSpy('validatefrom'),
    setErrors: createSpy('setErrors'),
    valid: true,
    getRawValue: createSpy().and.returnValue({
      description: '',
      deviceType: 'CM1X',
      faultCatalog: '',
      name: 'test123345',
      nameCheck: false
    }),
    value: createSpy().and.returnValue({
      description: '',
      deviceType: 'CM1X',
      faultCatalog: '',
      name: 'test123345',
      nameCheck: false
    }),
    controls: { name: new UntypedFormControl('test123345') },
    assignmentEntitiesCount: 1
  } as any;
  const mockMessageService = {
    add: createSpy()
  };
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };

  const mockDialogRef = {
    close: createSpy(),
    config: {
      width: CnhDialogSize.M
    }
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: {
        subscribe: createSpy().and.callFake((callback: any) => {
          callback({ items: [{ name: 1, livestreamMode: true, type: 1 }] });
        })
      }
    })
  };
  const mockSharedDataService = {
    getErrorStatusObservable: createSpy().and.returnValue(of(true))
  };
  const mockProfileService = {
    getDuplicateConfigName: createSpy().and.returnValue(of({ isConfigNameDuplicate: true, suggestion: ['test1'] })),
    getConfigurationRevisions: createSpy().and.returnValue(
      of({
        items: [
          {
            id: 1,
            artifacts: [{ type: 'CAN' }]
          }
        ],
        totalRecords: 1
      })
    ),
    getAssociations: createSpy().and.returnValue(of({})),
    updateConfiguration: createSpy().and.returnValue(of({ name: 'Test' })),
    getFaultCatalogs: createSpy().and.returnValue(of({})),
    activateArtifacts: createSpy().and.returnValue(of({})),
    generateEmptyArtifacts: createSpy().and.returnValue(of({})),
    deleteArtifact: createSpy().and.returnValue(of({})),
    getAssignmentEntities: createSpy().and.returnValue(
      of({ assignmentEntities: [{ name: 'text2', type: 'TECH_TYPE', livestreamMode: false }] })
    ),

    getSearchedProductItemsConflicts: createSpy().and.returnValue(
      of({
        items: [
          { name: '510258000', message: 'TECH_TYPE not found', configurationId: '1', configurationName: 'point1' }
        ]
      })
    )
  };
  const routerMock = {
    navigate: createSpy(),
    url: `/configurations/edit/1/version/1/all/false/false`
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, CnhStepsModule, CnhDialogModule],
      declarations: [EditProfileModalComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: ProfilesService, useValue: mockProfileService },
        { provide: SharedDataService, useValue: mockSharedDataService },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DIALOG_DATA,
          useValue: {
            configuration: {
              name: '',
              properties: [],
              deviceType: 'PCM_X',
              description: '',
              faultCatalog: '',
              assignmentEntities: [],
              lastArtifactActivatedBy: {},
              profiles: ['CAN', 'DUTY'],
              revisions: [{ artifacts: [{ type: 'CAN', status: 'Active' }], version: 1 }]
            }
          }
        },
        {
          provide: IconsRegistry,
          useValue: {
            registry: [],
            getIcon: createSpy()
          }
        },
        { provide: DialogRef, useValue: mockDialogRef }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditProfileModalComponent);
    component = fixture.componentInstance;
    component.profilesForm = new UntypedFormGroup({
      profiles: new UntypedFormControl([], [Validators.required])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('handleClose method should open confirmation dialog', () => {
    component['initialProfilesForm'] = ['CAN', 'DUTY'];
    component.handleClose();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should profile be checked and selected on init', () => {
    component.closeUniversalMessageForAssignmentEntities();
    expect(component.isVisibleUniversalMessageForAssignmentEntities).toBeFalse();
  });

  it('should be invalid when required fields are empty', () => {
    component.generalInformationForm.patchValue({
      name: '',
      deviceType: '',
      faultCatalog: ''
    });

    expect(component.generalInformationForm.valid).toBeFalse();
  });

  it('should not set error when name is unique', fakeAsync(() => {
    mockProfileService.getDuplicateConfigName.and.returnValue(of({ isConfigNameDuplicate: false }));
    component.generalInformationForm.patchValue({ name: 'UniqueName' });

    component.validateDuplicateName();
    tick();

    expect(component.generalInformationForm.controls.name.hasError('duplicate')).toBeFalse();
  }));

  it('should return correct artifact list based on configuration', () => {
    component.configuration = { deviceType: DEVICE_TYPES.PCMX } as any;
    spyOnProperty(component, 'isPCMXOrPCMRDevice', 'get').and.returnValue(true);

    const result = component['getArtifactTypesList']();

    expect(result).toContain(PROFILES_TYPES.gateway);
  });

  it('should go to the next step', () => {
    const spy = spyOn(component['steps'], 'next');
    component.generalInformationForm = generalInformationForm;
    component.proceed();
    expect(spy).toHaveBeenCalled();
  });

  it('should call update service and set saving to false', fakeAsync(() => {
    component.assignmentEntitiesForm = assignmentEntitiesForm;
    component['initialAssignmentEntitiesForm'] = initialAssignmentEntitiesForm;
    component.generalInformationForm = generalInformationForm;
    component.profilesForm.patchValue({
      profiles: [
        {
          label: 'CAN Profile',
          value: 'CAN',
          selected: true,
          disabled: true
        },
        {
          label: 'DUTY Profile',
          value: 'DUTY',
          selected: true,
          disabled: true
        }
      ]
    });
    component['initialProfilesForm'] = ['CAN'];
    component.activeRevision = { artifacts: [{ type: 'CAN', status: 'Active' }], version: 1 } as any;
    component.editProfile();
    tick(1);
    expect(mockProfileService.updateConfiguration).toHaveBeenCalled();
    expect(component.saving).toBe(false);

    flush();
  }));

  it('should activate artifact for active version', fakeAsync(() => {
    component.assignmentEntitiesForm = assignmentEntitiesForm;
    component['initialAssignmentEntitiesForm'] = {
      assignmentEntities: [{ name: 'text2', type: 'TECH_TYPE', livestreamMode: false }]
    };
    component.generalInformationForm = generalInformationForm;
    component.profilesForm.patchValue({
      profiles: [
        {
          label: 'CAN Profile',
          value: 'CAN',
          selected: true,
          disabled: true
        }
      ]
    });
    component['initialProfilesForm'] = ['CAN'];
    component.activeRevision = { artifacts: [{ type: 'CAN', status: 'Active' }], version: 1 } as any;
    //TODO: Fix this test
    component.configuration.deviceType = DEVICE_TYPES.PCMX;
    const spy = spyOn(component as any, 'onSaveChangesClick').and.callThrough();
    component.editProfile();
    tick(1);
    expect(spy).toHaveBeenCalled();
    expect(mockProfileService.activateArtifacts).toHaveBeenCalled();

    flush();
  }));

  it('should get productType Tech Type', () => {
    component.configuration.deviceType = 'PCM_X';
    component.searchBy = false;
    expect(component.selectedProductType).toEqual(PRODUCT_ITEM_TYPES.techType);
  });

  it('should get productType to VIN', () => {
    component.configuration.deviceType = 'PCM_X';
    component.searchBy = true;
    expect(component.selectedProductType).toEqual(PRODUCT_ITEM_TYPES.vin);
  });

  it('should validate Duplicate Name', () => {
    component.generalInformationForm.patchValue({ name: 'test12345' });
    component.validateDuplicateName();
    expect(mockProfileService.getDuplicateConfigName).toHaveBeenCalled();
  });

  // it('should import data', () => {
  //   component.importData();
  //   expect(mockDialog.open).toHaveBeenCalled();
  // });

  // it('should toggle product Type with message popup', () => {
  //   component.isConflictCheckRequired = true;
  //   component.assignmentEntitiesForm.patchValue({
  //     assignmentEntities: [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }]
  //   });
  //   component.onToggle({ originalEvent: new Event('abc'), checked: true });

  //   expect(mockDialog.open).toHaveBeenCalled();
  // });

  // it('should search product item service call', () => {
  //   component.searchItems = '';
  //   component.searchProductItem();
  //   expect(mockProfileService.getSearchedProductItems).not.toHaveBeenCalled();

  //   component.searchItems = '123';
  //   component.assignmentEntitiesForm.patchValue({
  //     assignmentEntities: [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }]
  //   });
  //   component.searchProductItem();
  //   expect(mockProfileService.getSearchedProductItems).not.toHaveBeenCalled();

  //   component.searchItems = '123,145';
  //   component.assignmentEntitiesForm.patchValue({
  //     assignmentEntities: [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }]
  //   });
  //   component.configuration.deviceType = 'PCM_X';
  //   component.searchProductItem();
  //   expect(component.isConflictCheckRequired).toBeTruthy();
  //   expect(component.searchItems).toBeFalsy();
  // });

  it('should validate Product Item On proceed button', () => {
    component.configuration.deviceType = 'PCM_X';
    component.isConflictCheckRequired = true;
    component.assignmentEntitiesForm.patchValue({
      assignmentEntities: [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }]
    });
    component.validateItemsOnProceed();
    expect(component.isConflictCheckRequired).toBeFalse();

    component.activeRevision = { artifacts: [{ type: 'CAN', status: 'Active' }], version: 1 } as any;
    component.configuration.isUniversal = false;
    component.assignmentEntitiesForm.patchValue({
      assignmentEntities: []
    });

    component.validateItemsOnProceed();
  });
  it('should return the correct placeholder based on searchBy value', () => {
    component.searchBy = true;
    expect(component.inputSearchPlaceHolder).toEqual('Enter one or more comma separated VINs');
    component.searchBy = false;
    expect(component.inputSearchPlaceHolder).toEqual('Enter one or more comma separated tech types');
  });

  it('should fetch assignment entities and update the form', fakeAsync(() => {
    const mockData = { assignmentEntities: [{ type: 'vin' }] };
    mockProfileService.getAssignmentEntities.and.returnValue(of(mockData));

    component.getAssignmentEntities();
    tick();
    fixture.detectChanges();

    expect(component.assignmentEntitiesForm.value.assignmentEntities).toEqual(mockData.assignmentEntities);
    expect(component.initialAssignmentEntitiesForm).toEqual(component.assignmentEntitiesForm.value);
    expect(component.saving).toBeFalse();
  }));

  it('should call showMissingProductItemMsg and set selectedIndex to 1 when assignmentEntities is empty and activeRevision exists', fakeAsync(() => {
    spyOn(component, 'validateItemsOnProceed');
    component.assignmentEntitiesForm = {
      value: { assignmentEntities: [] }
    } as any;
    component.activeRevision = { artifacts: [{ type: 'CAN', status: 'Active' }], version: 1 } as any;
    component.configuration = { isUniversal: false } as any;

    component.steps = { selectedIndex: 0 } as any;

    const stepEvent: StepperSelectionEvent = {
      selectedIndex: 0,
      previouslySelectedIndex: 1,
      selectedStep: { label: 'step1' } as any, // Mock CdkStep
      previouslySelectedStep: {} as any // Mock CdkStep
    };

    component.onChangeStep(stepEvent);

    tick(300);
    expect(component.steps.selectedIndex).toBe(0);
  }));

  it('should call validateProductItemOnProceed when navigating to select-profiles step with conflict check required', () => {
    spyOn(component, 'validateItemsOnProceed');
    component.isConflictCheckRequired = true;
    component.steps = { selectedIndex: 1 } as any;

    const stepEvent: StepperSelectionEvent = {
      selectedIndex: 1,
      previouslySelectedIndex: 1,
      selectedStep: { label: 'select-profiles' } as any,
      previouslySelectedStep: {} as any
    };

    component.onChangeStep(stepEvent);

    expect(component.validateItemsOnProceed).toHaveBeenCalled();
  });

  it('should not call validateProductItemOnProceed when navigating to a different step', () => {
    spyOn(component, 'validateItemsOnProceed');

    component.isConflictCheckRequired = true;
    const stepEvent: StepperSelectionEvent = {
      selectedIndex: 1,
      previouslySelectedIndex: 1,
      selectedStep: { label: 'another-step' } as any,
      previouslySelectedStep: {} as any
    };

    component.onChangeStep(stepEvent);

    expect(component.validateItemsOnProceed).not.toHaveBeenCalled();
  });
});
