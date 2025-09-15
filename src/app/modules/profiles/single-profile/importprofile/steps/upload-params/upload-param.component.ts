import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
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
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { TextWrapCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';
import { DragAndDropFileComponent } from 'src/app/shared/ui/upload-file/drag-and-drop-file/drag-and-drop-file.component';

@Component({
  selector: 'cpm-upload-param',
  templateUrl: './upload-param.component.html',
  styleUrls: ['./upload-param.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UploadParamComponent implements OnDestroy, OnInit {
  constructor(
    private cd: ChangeDetectorRef,
    public parametersService: ParametersService,
    private cnhDialog: CnhDialog
  ) {}
  public formDataList: FormData[] = [];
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
  public errorRecrodCount: number = 0;

  ngOnInit(): void {
    this.form.get('parameters')?.valueChanges.subscribe(() => {
      this.cd.markForCheck();
    });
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

  public proceed(): void {
    this.form.markAllAsTouched();
    Object.values(this.form.controls).forEach(control => {
      control.markAsDirty();
    });

    if (this.form.invalid) {
      return;
    }

    let formData: FormData = new FormData();
    if (this.form.value.canFile) {
      formData.append('can', this.form.value.canFile, this.form.value.canFile.name);
      this.formDataList.push(formData);
    } else {
      formData.append('signal', this.form.value.signalFile, this.form.value.signalFile.name);
    }
  }

  public onFileUpload(files: File[], fileType: string): void {
    this.form.patchValue({ [fileType]: files[0] });
    this.files = [this.form.value.canFile, this.form.value.signalFile].filter(file => file !== null);
  }

  public onDeleteFile(fileType: string): void {
    this.form.patchValue({ [fileType]: null });
    this.form.controls[fileType].markAsUntouched();
    this.files = [this.form.value.canFile, this.form.value.signalFile].filter(file => file !== null);

    if (this.files.length === 0) {
      this.form.controls['validationErrors'].setValue([]);
      this.form.controls['parameters'].setValue([]);
    }
    this.cd.detectChanges();
  }

  public showValidationErrorsDialog(): void {
    this.cnhDialog.open(this.validationErrorsDialogRef, {
      width: CnhDialogSize.L
    });
  }

  ngOnDestroy(): void {
    this.removeFile.unsubscribe();
    this.fileUploadResult.unsubscribe();
  }
  public deleteFile(index: number): void {
    this.displayFileUpload = true;
    if (index) {
      this.form.controls['signalFile'].setValue(null);
    } else {
      this.form.controls['canFile'].setValue(null);
    }
  }
}
