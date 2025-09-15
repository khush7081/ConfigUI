import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ImportParamConfigComponent } from './import-paramconfig.component';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { UntypedFormControl, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from '@cnh/design-system/api';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { ProfilesService } from '../../services/profiles.service';
import { CnhDialog, CnhDialogModule, CnhStepsModule, DIALOG_DATA } from '@cnh/design-system';
import { of, throwError } from 'rxjs';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import createSpy = jasmine.createSpy;
describe('ImportParamConfigComponent', () => {
  let component: ImportParamConfigComponent;
  let fixture: ComponentFixture<ImportParamConfigComponent>;
  let mockCd: jasmine.SpyObj<ChangeDetectorRef>;
  let mockMessageService: jasmine.SpyObj<MessageService>;
  let mockParametersService: jasmine.SpyObj<ParametersService>;
  let mockDialog: jasmine.SpyObj<CnhDialog>;

  const mockProfilesService = {
    getParameters: () => of([]),
    getConfigsForUpload: createSpy().and.returnValue(
      of([
        { id: 1, value: 'Config1' },
        { id: 2, value: 'Config2' }
      ])
    ),
    bulkCreateConfiguration: createSpy('postCanTemplate').and.returnValue(of({}))
  };

  beforeEach(async () => {
    mockCd = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges']);
    mockMessageService = jasmine.createSpyObj('MessageService', ['add']);
    mockParametersService = jasmine.createSpyObj('ParametersService', ['postParamConfigFile']);
    mockDialog = jasmine.createSpyObj('CnhDialog', ['closeAll']);

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, CnhDialogModule, CnhStepsModule],
      declarations: [ImportParamConfigComponent],
      providers: [
        { provide: ChangeDetectorRef, useValue: mockCd },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: ProfilesService, useValue: mockProfilesService },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DIALOG_DATA,
          useValue: {
            parameterType: PARAMETERS_TYPES.can
          }
        }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ImportParamConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getConfigListForUpload on ngOnInit and on deviceType change', () => {
    spyOn(component as any, 'getConfigListForUpload');
    component.ngOnInit();
    expect((component as any).getConfigListForUpload).toHaveBeenCalled();

    // Simulate deviceType change
    (component.form.controls['deviceType'] as UntypedFormControl).setValue(DEVICE_TYPES.PCMX);
    expect((component as any).getConfigListForUpload).toHaveBeenCalled();
  });

  it('should fetch config list and update configurationIdList', () => {
    mockProfilesService.getConfigsForUpload.and.returnValue(of(['id1', 'id2']));
    component.form.controls['deviceType'].setValue(DEVICE_TYPES.PCM);
    (component as any).getConfigListForUpload();
    expect(component.configurationIdList).toEqual(['id1', 'id2']);
    expect(component.isLoading).toBeFalse();
    expect(component.form.controls['configuration'].value).toBeNull();
  });

  it('should proceed to next step on onProceed', () => {
    component.steps = { next: jasmine.createSpy() } as any;
    component.onProceed();
    expect(component.steps.next).toHaveBeenCalled();
  });

  it('should go to previous step on onBack', () => {
    component.steps = { previous: jasmine.createSpy() } as any;
    component.onBack();
    expect(component.steps.previous).toHaveBeenCalled();
  });

  it('should not import if canFile and signalFile are invalid', () => {
    component.form.controls['canFile'].setValue(null);
    component.form.controls['signalFile'].setValue(null);
    component.onImportDataToPreview(true);
    expect(component.isLoading).toBeFalse();
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should import data and proceed if no errors', fakeAsync(() => {
    component.steps = { next: jasmine.createSpy() } as any;
    const file = new File(['dummy content'], 'test.csv', { type: 'text/csv' });
    component.form.controls['canFile'].setValue(file);
    component.form.controls['signalFile'].setValue(null);
    component.form.controls['canFile'].setErrors(null);
    const mockResponse = [
      {
        validItems: { fileName: 'file.csv', items: [{ item: { id: 1 } }] },
        validationErrors: { fileName: 'file.csv', errors: [] }
      }
    ] as any;
    mockParametersService.postParamConfigFile.and.returnValue(of(mockResponse));
    spyOn(component, 'getUploadFileData').and.callThrough();

    component.onImportDataToPreview(false);
    tick(); // flush observable

    expect(component.getUploadFileData).toHaveBeenCalledWith(mockResponse);
    expect(component.form.controls['parameters'].value).toEqual([{ id: 1 }]);
    expect(component.form.controls['validationErrors'].value).toEqual([]);
    expect(component.isLoading).toBeFalse();
    expect(component.steps.next).toHaveBeenCalled();
  }));
  it('should import data and not proceed if errors exist', fakeAsync(() => {
    component.steps = { next: jasmine.createSpy() } as any;
    const file = new File(['dummy content'], 'test.csv', { type: 'text/csv' });
    component.form.controls['canFile'].setValue(file);
    component.form.controls['signalFile'].setValue(null);
    component.form.controls['canFile'].setErrors(null);
    const mockResponse = [
      {
        validItems: { fileName: 'file.csv', items: [{ item: { id: 1 } }] },
        validationErrors: { fileName: 'file.csv', errors: [{ error: 'err' }] }
      }
    ] as any;
    mockParametersService.postParamConfigFile.and.returnValue(of(mockResponse));
    spyOn(component, 'getUploadFileData').and.callThrough();

    component.onImportDataToPreview(false);
    tick();
    expect(component.getUploadFileData).toHaveBeenCalledWith(mockResponse);
    expect(component.form.controls['parameters'].value).toEqual([{ id: 1 }]);
    expect(component.form.controls['validationErrors'].value).toEqual([{ error: 'err' }]);
    expect(component.isLoading).toBeFalse();
    expect(component.steps.next).not.toHaveBeenCalled();
  }));
  it('should handle error in onImportDataToPreview', fakeAsync(() => {
    const file = new File(['dummy content'], 'test.csv', { type: 'text/csv' });
    component.form.controls['canFile'].setValue(file);
    component.form.controls['signalFile'].setValue(null);
    component.form.controls['canFile'].setErrors(null);
    mockParametersService.postParamConfigFile.and.returnValue(throwError(() => new Error('fail')));
    component.onImportDataToPreview(false);
    tick();
    expect(component.isLoading).toBeFalse();
  }));

  it('should append files to FormData', () => {
    const formData = new FormData();
    const canFile = new File(['can content'], 'can.csv', { type: 'text/csv' });
    const signalFile = new File(['signal content'], 'signal.csv', { type: 'text/csv' });
    component.form.controls['canFile'].setValue(canFile);
    component.form.controls['signalFile'].setValue(signalFile);
    (component as any).appendFilesToFormData(formData);
    expect(formData.has('parameterFiles')).toBeTrue();
    expect(formData.getAll('parameterTypes')).toContain('CAN');
    expect(formData.getAll('parameterTypes')).toContain('SIGNAL');
  });

  it('should patch form values on fileUpload', () => {
    const data = {
      validItems: { fileName: 'file.csv', items: [{ item: { id: 1 } }] },
      validationErrors: { fileName: 'file.csv', errors: [{ error: 'err' }] }
    };
    component.fileUpload(data);
    expect(component.form.controls['parameters'].value).toEqual([{ id: 1 }]);
    expect(component.form.controls['validationErrors'].value).toEqual([{ error: 'err' }]);
  });

  it('should clean up on ngOnDestroy', () => {
    const spy = spyOn(component['unsubscribeAll'], 'next');
    const spy2 = spyOn(component['unsubscribeAll'], 'complete');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
  });

  it('should close dialog and show message', () => {
    spyOn(component as any, 'showMessage');
    (component as any).closeDialog();

    expect(component.isLoading).toBeFalse();
    expect((component as any).showMessage).toHaveBeenCalled();
  });

  it('should show message', () => {
    (component as any).showMessage('test');
    expect(mockMessageService.add).toHaveBeenCalledWith(jasmine.objectContaining({ summary: 'test' }));
  });

  it('should get upload file data', () => {
    const data = [
      {
        validItems: { fileName: 'file.csv', items: [{ item: { id: 1 } }] },
        validationErrors: { fileName: 'file.csv', errors: [{ error: 'err' }] }
      }
    ];
    const result = component.getUploadFileData(data as any);
    expect(result.params).toEqual([{ id: 1 }] as any);
    expect(result.errors).toEqual([{ error: 'err' }] as any);
  });

  // it('should bulk create configuration and show message', fakeAsync(() => {
  //   mockProfilesService.bulkCreateConfiguration.and.returnValue(of({}));
  //   spyOn(component as any, 'showMessage');
  //   component.form.controls['parameters'].setValue([{ id: 1 }]);
  //   component.form.controls['configuration'].setValue(['conf1']);
  //   component.bulkCreateConfiguration();
  //   tick(); // flush observable
  //   expect((component as any).showMessage).toHaveBeenCalled();
  //   tick(200); // advance timers for setTimeout
  //   expect(mockDialog.closeAll).toHaveBeenCalled();
  // }));

  it('should handle error in bulkCreateConfiguration', fakeAsync(() => {
    mockProfilesService.bulkCreateConfiguration.and.returnValue(throwError(() => new Error('fail')));
    component.form.controls['parameters'].setValue([{ id: 1 }]);
    component.form.controls['configuration'].setValue(['conf1']);
    component.bulkCreateConfiguration();
    tick();
    expect(component.isLoading).toBeFalse();
  }));
});
