import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { GridOptions } from 'ag-grid-community';
import { Subscription } from 'rxjs';
import { ImportParamtersFileResponse } from 'src/app/modules/parameters/services/import-parameters-file.models';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { DragAndDropFileComponent } from '../../../../../../../shared/ui/upload-file/drag-and-drop-file/drag-and-drop-file.component';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { TextWrapCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';

@Component({
  selector: 'cpm-upload-file',
  templateUrl: './upload-file.component.html',
  styleUrls: ['./upload-file.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UploadFileComponent implements OnDestroy, OnInit {
  constructor(public parametersService: ParametersService, private cnhDialog: CnhDialog) {}

  @ViewChild('dragAndDropFileRef', { static: false }) dragAndDropFileRef!: DragAndDropFileComponent;
  @ViewChild('validationErrorsDialogRef', { static: false }) validationErrorsDialogRef!: TemplateRef<CnhDialog>;
  @Output() removeFile = new EventEmitter();
  @Output() fileUploadResult = new EventEmitter();

  @Input() displayFileUpload: boolean = true;
  @Input() form!: UntypedFormGroup;
  @Input() multipleFilesAllowed: boolean = false;
  @Input() type!: string;

  public files: File[] = [];
  public size: number = 10485760;
  public fileType: string = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  private importParametersSubscription: Subscription | undefined;
  public errorRecrodCount: number = 0;

  public onFileDropped(files: File[]): void {
    this.importParametersSubscription = this.parametersService
      .postCanParameterFile(files, this.type === 'CAN' ? 'CAN' : 'SIGNAL')
      .subscribe((data: ImportParamtersFileResponse) => {
        this.files = files;
        this.form.controls['fileList'].setValue(this.files);
        this.fileUploadResult.emit(data);
        this.dragAndDropFileRef.inputFileRef.nativeElement.value = '';
        this.displayFileUpload = false;
        this.errorRecrodCount = new Set(data.validationErrors.errors.map(error => error.line)).size;
      });
  }

  ngOnInit(): void {
    this.files = this.form.value.fileList;
  }

  public gridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'Row',
        field: 'line',
        minWidth: 50,
        suppressMenu: true
      },
      {
        headerName: 'Description',
        field: 'message',
        minWidth: 200,
        suppressMenu: true,
        cellRenderer: TextWrapCellRendererComponent
      }
    ],
    rowModelType: 'clientSide',
    pagination: false
  };

  public deleteFile(index: number): void {
    this.displayFileUpload = true;
    this.removeFile.emit(index.toString());
  }

  public showValidationErrorsDialog(): void {
    this.cnhDialog.open(this.validationErrorsDialogRef, {
      width: CnhDialogSize.L
    });
  }

  ngOnDestroy(): void {
    this.importParametersSubscription?.unsubscribe();
  }
}
