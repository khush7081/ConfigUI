import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ParametersImportComponent } from './parameters-import.component';
import { Router } from '@angular/router';
import { MessageService } from '@cnh/design-system/api';
import { of } from 'rxjs';
import { ParametersService } from '../../../services/parameters.service';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CnhDialogModule, DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import createSpy = jasmine.createSpy;
import { CnhStepsModule } from '@cnh/design-system/kit/components/steps';
import { SelectionChangedEvent } from 'ag-grid-community';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IconsRegistry } from '@cnh/design-system/icons';
import { By } from '@angular/platform-browser';

describe('ParametersImportComponent', () => {
  let component: ParametersImportComponent;
  let fixture: ComponentFixture<ParametersImportComponent>;

  const files = [new File([], 'Test.csv'), { type: 'text/csv' }];

  const fileResult = {
    validItems: {
      fileName: 'Test.csv',
      items: [
        {
          line: 0,
          item: {
            id: 1,
            name: 'Test'
          }
        }
      ]
    },
    validationErrors: {
      fileName: 'Test.csv',
      items: []
    }
  };
  const routerMock = {
    navigate: createSpy(),
    url: '/parameters/can/list'
  };

  const mockMessageService = {
    add: createSpy()
  };

  const mockParametersService = {
    getParameters: () => of([]),
    getTemplateParameterByTemplateId: createSpy().and.returnValue(of([{ id: 1 }])),
    postCanParameterFile: createSpy('postCanTemplate').and.returnValue(of(fileResult)),
    postCanTemplate: createSpy('postCanTemplate').and.returnValue(of({ id: 1 })),
    updateCanTemplateParameters: createSpy('updateCanTemplateParameters').and.returnValue(of({})),
    createCanParameterTemplates: createSpy().and.returnValue(of([{ id: 1 }]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CnhDialogModule, CnhStepsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ParametersService, useValue: mockParametersService },
        {
          provide: DIALOG_DATA,
          useValue: {
            parameterType: PARAMETERS_TYPES.can
          }
        },
        {
          provide: IconsRegistry,
          useValue: {
            registry: [],
            getIcon: createSpy()
          }
        }
      ],
      declarations: [ParametersImportComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ParametersImportComponent);
    component = fixture.componentInstance;
    component.form = new UntypedFormGroup({
      fileList: new UntypedFormControl(files, [Validators.required]),
      templateName: new UntypedFormControl(null),
      templateDescription: new UntypedFormControl(null),
      template: new UntypedFormControl(null),
      parameters: new UntypedFormControl([]),
      validationErrors: new UntypedFormControl([]),
      importType: new UntypedFormControl('skip')
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should increment step on button click', () => {
    component.form.controls['fileList'].setValue(files);
    component.form.controls['parameters'].setValue([{ id: 1, familyCode: 'fc', resolution: 1, offset: 1 }]);
    component.onProceedWithImport();
    expect(component.displayFileUpload).toBeFalsy();
  });

  it('should not go to the next step', () => {
    const spy = spyOn(component.steps, 'next');
    component.form.patchValue({ fileList: null, parameters: [] });
    component.onProceedWithImport();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should decrement step on back click', () => {
    const spy = spyOn(component.steps, 'previous');
    component.form.controls['fileList'].setValue(files);
    component.onBack();
    expect(spy).toHaveBeenCalled();
  });

  it('should go back', () => {
    const spy = spyOn(component.steps, 'previous');
    component.onBack();
    expect(spy).toHaveBeenCalled();
  });

  it('should change selected parameters', () => {
    const event = {
      api: {
        getSelectedRows: createSpy().and.returnValue([])
      }
    } as any;
    component.canParamSelectionChange(event as SelectionChangedEvent);
    expect(component.selectedCanParameters).toEqual([]);
  });

  it('should display file upload on remove file', () => {
    component.removeFile();
    expect(component.displayFileUpload).toBe(true);
  });

  it('should fill data after file upload processing', () => {
    let file = {
      validItems: { fileName: 'file.csv', items: [] },
      validationErrors: { fileName: 'file.csv', errors: [] }
    };
    component.fileUpload(file);
    expect(component.displayFileUpload).toEqual(false);
  });

  it('should not import data for invalid form', () => {
    component.form = new UntypedFormGroup({
      importType: new UntypedFormControl('new')
    });
    component.selectedCanParameters = [];
    fixture.detectChanges();
    component.onImportData();
    expect(component.form.value.importType).toBe('new');
  });

  describe('onImportData method', () => {
    // it('should create parameters', () => {
    //   component.form.patchValue({ importType: 'new' });
    //   component.selectedCanParameters = [];
    //   component.onImportData();
    //   expect(mockMessageService.add).toHaveBeenCalled();
    // });

    it('should create new template', () => {
      component.form.patchValue({ importType: 'new' });
      component.selectedCanParameters = [{ id: 1 }] as any;
      fixture.detectChanges();
      component.onImportData();
      expect(mockMessageService.add).toHaveBeenCalled();
    });

    it('should update new template', fakeAsync(() => {
      component.form.patchValue({ importType: 'add', template: { name: 'test', id: 1 } });
      component.selectedCanParameters = [{ id: 1 }] as any;
      fixture.detectChanges();
      component.onImportData();
      tick(1);
      expect(mockMessageService.add).toHaveBeenCalled();
    }));
  });

  it(`should be able to upload file`, fakeAsync(() => {
    fixture.detectChanges();
    spyOn(component, 'fileUpload');
    const cpmuploadfile = fixture.debugElement.query(By.css('cpm-upload-file'));
    cpmuploadfile.triggerEventHandler('fileUploadResult', null);
    tick();
    fixture.detectChanges();
    fixture.whenStable().then(() => {
      expect(component.fileUpload).toHaveBeenCalled();
    });
    fixture.detectChanges();
  }));

  it(`should be able to remove file`, fakeAsync(() => {
    fixture.detectChanges();
    spyOn(component, 'removeFile');
    const cpmuploadfile = fixture.debugElement.query(By.css('cpm-upload-file'));
    cpmuploadfile.triggerEventHandler('removeFile', null);
    tick();
    fixture.detectChanges();
    fixture.whenStable().then(() => {
      expect(component.removeFile).toHaveBeenCalled();
    });
    fixture.detectChanges();
  }));
});
