import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ImportAssignmentEntitiesModalComponent } from './import-assignment-entities-modal.component';
import { CnhDialog, DialogRef } from '@cnh/design-system';
import createSpy = jasmine.createSpy;
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';

describe('ImportAssignmentEntitiesModalComponent', () => {
  let component: ImportAssignmentEntitiesModalComponent;
  let fixture: ComponentFixture<ImportAssignmentEntitiesModalComponent>;

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of('save')
    }),
    closeAll: createSpy()
  };

  const mockDialogRef = {
    close: createSpy()
  };

  const mockMessageService = {
    add: createSpy()
  };

  const mockProfileService = {
    postAssignmentEntitiesFile: createSpy().and.returnValue({
      pipe: createSpy().and.returnValue({
        subscribe: createSpy().and.callFake((callback: any) => {
          callback({ validItems: [], validationErrors: [] });
        })
      })
    })
  };

  const blob = new Blob(['file1.xlsx'], { type: '*/*' });
  const file = <File>blob;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportAssignmentEntitiesModalComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: DialogRef, useValue: mockDialogRef },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ProfilesService, useValue: mockProfileService },
        { provide: CnhDialog, useValue: mockDialog }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ImportAssignmentEntitiesModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show validation dialog', () => {
    component.showValidationErrorsDialog();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should delete file', () => {
    component.onDeleteFile();
    expect(component.file).toBeNull();
  });

  it('should call exportDataAsCsv on gridApi', () => {
    component.validationErrorGrid = {
      gridApi: {
        exportDataAsCsv: jasmine.createSpy('exportDataAsCsv')
      }
    } as any;

    component.ExportToCSV();
    expect(component.validationErrorGrid.gridApi.exportDataAsCsv).toHaveBeenCalled();
  });

  describe('importData method', () => {
    it('should show error', () => {
      component.file = null;
      component.importData();
      expect(component.isFilesMissing).toBeTruthy();
    });

    it('should import data', fakeAsync(() => {
      component.file = file;
      component.importData();
      tick();
      expect(mockDialogRef.close).toHaveBeenCalled();
    }));
  });

  it('should upload file', fakeAsync(() => {
    component.dialogRef = { config: { data: { deviceType: 'CM1X' } } } as DialogRef;
    const uploadFile = new File(['file1.xlsx'], 'file1.xlsx', { type: '*/*' });
    component.onFileUpload([uploadFile]);
    tick();
    expect(mockProfileService.postAssignmentEntitiesFile).toHaveBeenCalled();
  }));
});
