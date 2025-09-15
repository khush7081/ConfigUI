import { ComponentFixture, TestBed } from '@angular/core/testing';
import createSpy = jasmine.createSpy;
import { ProductItemStepComponent } from './product-item-step.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { CnhStepsModule, CnhDialogModule, CnhDialog } from '@cnh/design-system';
import { of } from 'rxjs';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';
import { MessageService } from 'primeng/api';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { PCM_DEVICE_PROFILES } from '@constants/profiles.constants';
import { ProfileSelection } from 'src/app/modules/profiles/services/profiles.model';

describe('ProductItemStepComponent', () => {
  let component: ProductItemStepComponent;
  let fixture: ComponentFixture<ProductItemStepComponent>;

  const mockProfilesService = {
    createConfiguration: createSpy().and.returnValue(of({})),
    getDeviceTypes: createSpy().and.returnValue(of([])),
    updateArtifacts: createSpy().and.returnValue(of({ version: 1 })),
    activateArtifacts: createSpy().and.returnValue(of({})),
    getFaultCatalogs: createSpy().and.returnValue(of([])),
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductItemStepComponent],
      imports: [CnhStepsModule, CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: ProfilesService, useValue: mockProfilesService },
        { provide: CnhDialog, useValue: mockDialog },
        { provide: MessageService, useValue: mockMessageService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductItemStepComponent);
    component = fixture.componentInstance;

    component.generalInfoForm = new UntypedFormGroup({
      name: new UntypedFormControl('', [Validators.required]),
      description: new UntypedFormControl(''),
      faultCatalog: new UntypedFormControl(''),
      isUniversal: new UntypedFormControl(false),
      deviceType: new UntypedFormControl('CM1X', [Validators.required]),
      faults: new UntypedFormControl({})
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
      longIdleThresholdSec: new UntypedFormControl(600, [Validators.required])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should search product item service call', () => {
    component.searchItems = '';
    component.searchProductItem();
    expect(mockProfilesService.getSearchedProductItems).not.toHaveBeenCalled();

    component.searchItems = '123';
    component.form.patchValue({ assignmentEntities: [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }] });
    component.searchProductItem();
    expect(mockProfilesService.getSearchedProductItems).not.toHaveBeenCalled();

    component.searchItems = '123,145';
    component.form.patchValue({ assignmentEntities: [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }] });
    component.searchProductItem();
    expect(component.searchItems).toBeFalsy();
  });

  it('should toggle product Type with message popup', () => {
    component.form.patchValue({ assignmentEntities: [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }] });
    component.onToggle({ originalEvent: new Event('abc'), checked: true });

    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should import data', () => {
    component.importData();
    expect(mockDialog.open).toHaveBeenCalled();
  });
});
