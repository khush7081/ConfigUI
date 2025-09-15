import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ImportDataModalComponent } from './import-data-modal.component';
import { DialogRef } from '@cnh/design-system';
import { MessageService } from '@cnh/design-system/api';
import createSpy = jasmine.createSpy;
import { CatalogService } from '../../services/catalog.service';
import { of } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ImportDataModalComponent', () => {
  let component: ImportDataModalComponent;
  let fixture: ComponentFixture<ImportDataModalComponent>;
  const mockMessageService = {
    add: createSpy()
  };
  const mockCatalogService = {
    importDDICatalog: createSpy().and.returnValue(of([]))
  };
  const mockDialogRef = {
    close: createSpy()
  };
  const blob = new Blob([''], { type: 'text/html' });
  const file = <File>blob;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [ImportDataModalComponent],
      providers: [
        { provide: CatalogService, useValue: mockCatalogService },
        { provide: DialogRef, useValue: mockDialogRef },
        { provide: MessageService, useValue: mockMessageService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ImportDataModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('importData method', () => {
    it('should show error', () => {
      component.importData();
      expect(component.isFilesMissing).toBeTruthy();
    });

    it('should import data', fakeAsync(() => {
      component.onFileUpload([file]);
      component.importData();
      tick();
      expect(mockMessageService.add).toHaveBeenCalled();
    }));
  });

  it('should delete file', () => {
    component.onDeleteFile();
    expect(component.file).toBeNull();
  });
});
