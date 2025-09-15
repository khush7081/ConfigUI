import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import createSpy = jasmine.createSpy;
import { CnhDialog, DialogRef } from '@cnh/design-system';
import { MessageService } from '@cnh/design-system/api';
import { ReactiveFormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ImportConfigurationProfileModalComponent } from './import-configuration-profile-modal.component';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';

describe('ImportConfigurationProfileModalComponent', () => {
  let component: ImportConfigurationProfileModalComponent;
  let fixture: ComponentFixture<ImportConfigurationProfileModalComponent>;
  const mockMessageService = {
    add: createSpy()
  };
  const mockProfileService = {
    postConfigurationProfileFile: createSpy().and.returnValue(
      of({
        configurationId: '12345678900987654321',
        configurationImportValidationErrors: {
          revisionAndDeviceType: {
            items: [
              {
                message: 'Device Type should be CM1X',
                artifactType: 'DUTY'
              }
            ]
          }
        }
      })
    ),
    deleteConfiguration: createSpy().and.returnValue(of({}))
  };

  const mocksharedDataService = {
    getErrorStatusObservable: createSpy().and.returnValue(of([true]))
  };

  const mockDialogRef = {
    close: createSpy()
  };

  const mockDialog = {
    open: createSpy().and.returnValue({ closed: { subscribe: createSpy().and.returnValue(of({})) } }),
    closed: { subscribe: createSpy().and.returnValue(of({})) },
    closeAll: createSpy()
  };

  const blob = new Blob([''], { type: 'application/json' });
  const file = <File>blob;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportConfigurationProfileModalComponent],
      imports: [ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ProfilesService, useValue: mockProfileService },
        { provide: DialogRef, useValue: mockDialogRef },
        { provide: MessageService, useValue: mockMessageService },
        { provide: CnhDialog, useValue: mockDialog },
        { provide: SharedDataService, useValue: mocksharedDataService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ImportConfigurationProfileModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Import operations', () => {
    it('should validate form', () => {
      component.onDeleteFile('can');
      component.proceed();
      expect(component.form.invalid).toBeTruthy();
    });

    it('should import data', fakeAsync(() => {
      component.isLoading = true;
      component.onFileUpload('can', [file]);
      component.onFileUpload('duty', [file]);
      component.proceed();
      tick();
      expect(component.isLoading).toBeTruthy();
    }));

    it('should validate form when device type is PCM', () => {
      component.form.patchValue({ deviceType: 'PCM' });
      component.onFileUpload('can', [file]);
      component.proceed();
      expect(component.form.value.dutyFile).toBeNull();
    });

    it('should import data for PCM or PCMF device type', fakeAsync(() => {
      component.isLoading = true;
      component.onFileUpload('can', [file]);
      component.onFileUpload('duty', [file]);
      component.proceed();
      tick();
      expect(component.isLoading).toBeTruthy();
    }));

    it('should validate and upload files for PCM-RIOT device type', fakeAsync(() => {
      component.form.patchValue({ deviceType: 'PCM_RIOT', name: 'k' });
      component.proceed();
      tick();
      expect(component.form.value.dutyFile).toBeNull();
    }));

    it('should delete file', () => {
      component.onFileUpload('duty', [file]);
      component.onDeleteFile('duty');
      expect(component.form.value.dutyFile).toBeNull();
    });

    it('should discard configuration', () => {
      component.configId = '12345678900987654321';
      component.discard(component.configId);
      expect(mockDialog.closeAll).toHaveBeenCalled();
    });

    it('should close dialog', () => {
      component.close();
      expect(mockDialog.closeAll).toHaveBeenCalled();
    });
  });
});
