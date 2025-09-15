import { CnhStepsModule } from '@cnh/design-system/kit/components/steps';
import { CommonModule } from '@angular/common';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { CnhDialogModule, DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { of } from 'rxjs';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { ProfilesService } from '../../../services/profiles.service';
import { ViewProfileModalComponent } from './view-profile-modal.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { IconsRegistry } from '@cnh/design-system/icons';
import createSpy = jasmine.createSpy;

describe('ViewProfileModalComponent', () => {
  let component: ViewProfileModalComponent;
  let fixture: ComponentFixture<ViewProfileModalComponent>;

  const mockProfileService = {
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
    getAssignmentEntities: createSpy().and.returnValue(
      of({ assignmentEntities: [{ name: 'text2', type: 'TECH_TYPE', livestreamMode: false }] })
    )
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, CnhDialogModule, CnhStepsModule],
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ViewProfileModalComponent],
      providers: [
        { provide: ProfilesService, useValue: mockProfileService },
        {
          provide: DIALOG_DATA,
          useValue: {
            profile: {
              id: 1,
              name: '',
              properties: [],
              deviceType: 'PCM_X',
              description: '',
              faultCatalog: '',
              assignmentEntities: [],
              profiles: []
            }
          }
        },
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
    fixture = TestBed.createComponent(ViewProfileModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true if profile needs to be checked', () => {
    component.artifactsTypes = ['CAN'];
    expect(component.isProfileChecked('CAN')).toBe(true);
  });

  it('should return devicetype label', () => {
    component.profile.deviceType = 'PCM_X';
    expect(component.deviceType).toEqual('PCM - EdgeX');
  });
  it('should return true when deviceType is PCMR or PCMX', () => {
    component.generalInformationForm.value.deviceType = DEVICE_TYPES.PCMX;
    expect(component.isPCMXOrPCMRDevice).toBeTrue();

    component.generalInformationForm.value.deviceType = DEVICE_TYPES.PCMR;
    expect(component.isPCMXOrPCMRDevice).toBeTrue();
  });

  it('should return placeholder with "VINs" when searchBy is true', () => {
    component.searchBy = true;

    expect(component.inputSearchPlaceHolder).toBe('Enter one or more comma separated VINs');
  });

  it('should return true when deviceType is PCMR and profileName is Telemetry', () => {
    component.profile.deviceType = DEVICE_TYPES.PCMR;
    const result = component.isProfileChecked('Telemetry');

    expect(result).toBeTrue();
  });

  it('should fetch assignment entities and update the form', fakeAsync(() => {
    const mockData = { assignmentEntities: [{ type: 'vin' }] };
    mockProfileService.getAssignmentEntities.and.returnValue(of(mockData));

    component.getAssignmentEntities();
    tick();
    fixture.detectChanges();

    expect(component.assignmentEntitiesForm.value.assignmentEntities).toEqual(mockData.assignmentEntities);
    expect(component.loading).toBeFalse();
  }));
});
