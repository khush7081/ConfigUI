import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DragAndDropFileComponent } from './drag-and-drop-file.component';
import { MessageService } from '@cnh/design-system/api';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FileFormatPipe } from 'src/app/shared/pipes/file/file-format.pipe';
import { PipesModule } from 'src/app/shared/pipes/pipes.module';

describe('DragAndDropFileComponent', () => {
  let component: DragAndDropFileComponent;
  let fixture: ComponentFixture<DragAndDropFileComponent>;
  const mockMessageService = {
    add: createSpy()
  };

  const blob = new Blob(['1.csv'], { type: 'text/csv' });
  const file = <File>blob;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DragAndDropFileComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [PipesModule],
      providers: [{ provide: MessageService, useValue: mockMessageService }, FileFormatPipe]
    }).compileComponents();

    fixture = TestBed.createComponent(DragAndDropFileComponent);
    component = fixture.componentInstance;
    component.size = 10485760;
    component.type = 'text/csv';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onFileDropped method', () => {
    it('should emit event', () => {
      const spy = spyOn(component.fileUpload, 'emit');
      const fileArray = {
        0: file,
        length: 1,
        item: () => file
      };
      component.onFileDropped(fileArray);
      expect(spy).toHaveBeenCalled();
    });

    it('should show error message', () => {
      const fileArray = {
        0: file,
        1: file,
        length: 2,
        item: () => file
      };
      component.onFileDropped(fileArray);
      expect(mockMessageService.add).toHaveBeenCalled();
    });
  });

  it('fileBrowseHandler should emit event', () => {
    const spy = spyOn(component.fileUpload, 'emit');
    component.fileBrowseHandler({ target: { files: [file] } } as unknown as Event);
    expect(spy).toHaveBeenCalled();
  });

  it('fileBrowseHandler should not emit event', () => {
    const spy = spyOn(component.fileUpload, 'emit');
    component.format = 'html';
    const dummyFile = <File>new Blob(['1.html'], { type: 'text/html' });
    component.fileBrowseHandler({ target: { files: [dummyFile] } } as unknown as Event);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not add file on file drop if file size is big', () => {
    const dummyFile = <File>new Blob([''], { type: 'text/csv' });
    const fileArray = {
      0: dummyFile,
      length: 1,
      item: () => dummyFile
    };
    Object.defineProperty(fileArray[0], 'size', { value: 10485760 + 1 });
    component.onFileDropped(fileArray);
    expect(mockMessageService.add).toHaveBeenCalled();
  });
});
