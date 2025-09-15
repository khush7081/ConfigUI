import { ComponentFixture, TestBed } from '@angular/core/testing';
import createSpy = jasmine.createSpy;
import { TemplateFormComponent } from './template-form.component';
import { of } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { ParametersService } from '../../../services/parameters.service';
import { ImportParamtersFileResponse } from '../../../services/import-parameters-file.models';
import { CnhDialogModule, CnhDialogSize } from '@cnh/design-system/kit/components/dialog';
import { CnhDialog, DialogRef } from '@cnh/design-system';
import { ColDef } from 'ag-grid-community';
import { DeleteMessageData } from '@interfaces/general.interface';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, ReactiveFormsModule } from '@angular/forms';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { AddExistingTemplateParametersDialogComponent } from 'src/app/shared/ui/dialogs/add-existing-template-parameters-dialog/add-existing-template-parameters-dialog.component';

describe('TemplateFormComponent', () => {
  let component: TemplateFormComponent;
  let fixture: ComponentFixture<TemplateFormComponent>;
  let fileResult: ImportParamtersFileResponse = {
    validItems: { fileName: 'file1.csv', items: [] },
    validationErrors: { fileName: 'file1.csv', errors: [] }
  };

  const mockParametersService = {
    getCanTemplateParameters: () => of([{ name: 'test', displayname: 'test description' }]),
    createCanParameterTemplates: createSpy().and.returnValue(of([{}])),
    deleteTemplateById: () => of()
  };

  const mockMessageService = {
    add: createSpy()
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of({ parameters: [], actions: [] })
    }),
    closeAll: createSpy()
  };

  const gridParams = {
    data: {
      id: 1,
      name: 'Test'
    },
    rowIndex: 0,
    api: {
      sizeColumnsToFit: createSpy()
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: MessageService, useValue: mockMessageService },
        { provide: ParametersService, useValue: mockParametersService },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DialogRef,
          useValue: {
            config: {
              width: CnhDialogSize.L
            }
          }
        }
      ],
      imports: [CnhDialogModule, ReactiveFormsModule],
      declarations: [TemplateFormComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TemplateFormComponent);
    component = fixture.componentInstance;
    component.templateForm = new UntypedFormGroup({
      templateName: new UntypedFormControl(''),
      description: new UntypedFormControl(''),
      parameters: new UntypedFormControl([])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should include "Create', () => {
    expect(component.templateForm.get('templateName')?.setValue('')).toBeFalsy();
  });

  it('should create a form with two textboxes', () => {
    expect(component.templateForm.contains('templateName')).toBe(true);
    expect(component.templateForm.contains('description')).toBe(true);
  });

  it('templateName should be required', () => {
    expect(component.templateForm.get('templateName')?.setValue('')).toBeFalsy();
  });

  it('should open parameter modal', () => {
    component.paramsMenuItems[0].command!();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should display file upload on remove file', () => {
    component.removeFile();
    expect(component.files).toEqual([]);
    expect(component.displayFileUpload).toBe(true);
  });

  it('should reset on cancel', () => {
    component.onCancelFileUploadDialog();
    expect(component.displayFileUpload).toBe(true);
  });

  it('should fill data after file upload processing', () => {
    component.fileUpload(fileResult);
    expect(component.displayFileUpload).toBe(false);
  });

  it('should open file modal', () => {
    component.paramsMenuItems[1].command!();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should import data for file records', () => {
    component.successRecords = [{ id: 1 }];
    component.onImportData();
    expect(mockDialog.closeAll).toHaveBeenCalled();
  });

  describe('grid actions', () => {
    it('should open View Param Dialog', () => {
      (<ColDef>component.canParamsGridConfig.columnDefs![9]).cellRendererParams.actions[0].command({ data: [] });
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should open Confirm Dialog', () => {
      (<ColDef>component.canParamsGridConfig.columnDefs![9]).cellRendererParams.actions[1].command({
        params: gridParams
      });
      expect(mockMessageService.add).toHaveBeenCalled();
    });

    it('should return readonlyMode value', () => {
      const isHidden = (<ColDef>component.canParamsGridConfig.columnDefs![9]).cellRendererParams.actions[1].isHidden();
      expect(isHidden).toBeFalsy();
    });
  });

  it('should undo deletion', () => {
    const deletedItem = '123';
    const messages = [{ data: { deletedItem } }];
    component.undoDeletion(
      <any>{ messages, cd: { detectChanges: createSpy() } },
      <DeleteMessageData<any>>{ deletedItem, type: 'parameters' }
    );
    expect(component.templateForm.value.parameters.length).toBe(1);
  });

  it('should open dialog', () => {
    component.openParamsModal();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should add Parameter Templates', () => {
    component.addParameterTemplates(component.templateForm.value.parameters);
    expect(component.templateForm.value.parameters.length).toBe(0);
  });
  it('should open parameters modal and add selected parameters', () => {
    const mockParameters = [
      { id: 1, name: 'Parameter 1' },
      { id: 2, name: 'Parameter 2' }
    ];

    component.templateForm.patchValue({ parameters: mockParameters });

    mockDialog.open.and.returnValue({
      closed: of(mockParameters)
    });

    component.openParamsModal();
    expect(mockDialog.open).toHaveBeenCalledWith(AddExistingTemplateParametersDialogComponent, {
      width: CnhDialogSize.L,
      data: {
        currentParamsType: component.type === 'CAN' ? PARAMETERS_TYPES.can : PARAMETERS_TYPES.signal,
        selectedParameters: [...mockParameters]
      }
    });
  });
});
