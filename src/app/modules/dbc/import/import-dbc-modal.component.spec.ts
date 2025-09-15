import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ImportDBCModalComponent } from './import-dbc-modal.component';
import { of } from 'rxjs';
import createSpy = jasmine.createSpy;
import { DialogRef } from '@cnh/design-system';
import { MessageService } from '@cnh/design-system/api';
import { UntypedFormControl, UntypedFormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DBCService } from '../services/dbc.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ImportDBCModalComponent', () => {
  let component: ImportDBCModalComponent;
  let fixture: ComponentFixture<ImportDBCModalComponent>;
  const mockMessageService = {
    add: createSpy()
  };
  const mockDBCService = {
    importDBC: createSpy().and.returnValue(of([]))
  };
  const mockDialogRef = {
    close: createSpy()
  };
  const blob = new Blob([''], { type: 'text/html' });
  const file = <File>blob;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportDBCModalComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: DBCService, useValue: mockDBCService },
        { provide: DialogRef, useValue: mockDialogRef },
        { provide: MessageService, useValue: mockMessageService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ImportDBCModalComponent);
    component = fixture.componentInstance;
    component.form = new UntypedFormGroup({
      file: new UntypedFormControl(null, [Validators.required]),
      techType: new UntypedFormControl(null, [Validators.required, Validators.minLength(2), Validators.maxLength(9)])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('importData method', () => {
    it('should validate form', () => {
      component.onDeleteFile();
      component.importData();
      expect(component.form.invalid).toBeTruthy();
    });

    it('should import data', fakeAsync(() => {
      component.form.patchValue({ techType: '12345678' });
      component.onFileUpload([file]);
      component.importData();
      tick();
      expect(mockMessageService.add).toHaveBeenCalled();
    }));
  });

  it('should delete file', () => {
    component.onDeleteFile();
    expect(component.form.value.file).toBeNull();
  });
});
