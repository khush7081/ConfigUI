import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { UploadFileComponent } from './upload-file.component';
import { Router } from '@angular/router';

import createSpy = jasmine.createSpy;
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { of } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { UntypedFormControl, UntypedFormGroup, ReactiveFormsModule } from '@angular/forms';
import { DragAndDropFileComponent } from '../../../../../../../shared/ui/upload-file/drag-and-drop-file/drag-and-drop-file.component';
import { By } from '@angular/platform-browser';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('UploadFileComponent', () => {
  let component: UploadFileComponent;
  let fixture: ComponentFixture<UploadFileComponent>;
  let dragAndDropFileRef = {
    inputFileRef: {
      nativeElement: {
        value: 'test'
      }
    }
  } as DragAndDropFileComponent;
  let errorResponse = [
    {
      id: 1,
      name: 'sample error 1',
      description: 'sample error description 1'
    },
    {
      id: 2,
      name: 'sample error 2',
      description: 'sample error description 2'
    }
  ];
  let successResponse = [
    {
      id: 1,
      name: 'sample 1',
      familyCode: 'sample family code',
      line: 0,
      bitlen: 4,
      startbit: 10,
      resolution: 3,
      offset: 4
    },
    {
      id: 2,
      name: 'sample 2',
      familyCode: 'sample family code 2',
      line: 1,
      bitlen: 5,
      startbit: 11,
      resolution: 4,
      offset: 5
    }
  ];
  let files = [{ name: 'Test.csv', size: 10000 }];
  let items = {
    successRecords: successResponse,
    errorRecords: errorResponse,
    fileList: files
  };
  let fileResult = { totalRecords: 2, items: items, validationErrors: { errors: [] } };
  const routerMock = {
    navigate: createSpy(),
    url: '/parameters/can/list'
  };
  const mockParametersService = {
    getParameters: () => of([]),
    getFilterValues: () => of([]),
    postCanParameterFile: () => of(fileResult)
  };
  const mockMessageService = {
    add: () => of({ severity: 'error', summary: 'Single file upload allowed' })
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ParametersService, useValue: mockParametersService }
      ],
      imports: [CnhDialogModule, ReactiveFormsModule],
      declarations: [UploadFileComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadFileComponent);
    component = fixture.componentInstance;
    component.files = [];
    component.form = new UntypedFormGroup({
      fileList: new UntypedFormControl([])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add file on file drop', fakeAsync(() => {
    component.dragAndDropFileRef = dragAndDropFileRef;
    const blob = new Blob([''], { type: 'text/csv' });
    component.onFileDropped([<File>blob]);
    tick();
    expect(component.files.length).toBe(1);
    expect(component.displayFileUpload).toBe(false);
  }));

  it('should remove from file list', () => {
    component.files.push({ name: '', size: 1000 } as File);
    expect(component.files.length).toBe(1);

    component.deleteFile(0);
    expect(component.displayFileUpload).toBe(true);
  });

  it('should have the cnh inline message', () => {
    const cnhInline = fixture.debugElement.queryAll(By.css('cnh-inline-message'));
    expect(cnhInline).toBeTruthy();
  });

  it('should show validation dialog', () => {
    const spy = spyOn(component['cnhDialog'], 'open');
    component.showValidationErrorsDialog();
    expect(spy).toHaveBeenCalled();
  });
});
