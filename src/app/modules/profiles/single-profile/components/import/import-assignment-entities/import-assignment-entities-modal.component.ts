import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { CnhDialog, CnhDialogSize, DialogRef } from '@cnh/design-system';
import { Subject } from 'rxjs';
import { GridOptions } from 'ag-grid-community';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';
import { takeUntil } from 'rxjs/operators';
import {
  ErrorRecords,
  ImportAssignmentEntitiesFileResponse,
  Items
} from 'src/app/modules/profiles/services/profiles.model';
import { groupByWithCount } from 'src/app/utils/utils';
import { AgGridTemplateComponent } from 'src/app/shared/ui/ag-grid/ag-grid-template.component';

const ProductTypes: { [key: string]: string } = {
  TECH_TYPE: 'Tech type',
  VIN: 'VIN'
};

@Component({
  selector: 'cpm-assignment-entities-import',
  templateUrl: './import-assignment-entities-modal.component.html',
  styleUrls: ['./import-assignment-entities-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ImportAssignmentEntitiesModalComponent implements OnDestroy {
  public uploadFileIcon!: string;
  public file!: File | null;
  public isFilesMissing: boolean = false;
  public isLoading: boolean = false;
  private unsubscribeAll: Subject<void> = new Subject();
  @ViewChild('validationErrorsDialogRef', { static: false }) validationErrorsDialogRef!: TemplateRef<CnhDialog>;
  @ViewChild('validationErrorGrid') validationErrorGrid!: AgGridTemplateComponent;

  public validationErrors: ErrorRecords[] = [];
  public errorRecrodCount: number = 0;
  public validItems: Items[] = [];
  public successMessage: string = '';

  constructor(
    public dialogRef: DialogRef,
    public profileService: ProfilesService,
    private cnhDialog: CnhDialog,
    private cd: ChangeDetectorRef
  ) {}

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public importData(): void {
    if (!this.file) {
      this.isFilesMissing = true;
      return;
    }

    this.dialogRef.close({ items: this.validItems, message: this.successMessage });
  }

  public onFileUpload(files: File[]): void {
    this.isLoading = true;
    this.isFilesMissing = false;
    this.profileService
      .postAssignmentEntitiesFile(
        files,
        this.dialogRef.config.data.deviceType,
        this.dialogRef.config.data.productType,
        this.dialogRef.config.data.configId
      )
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(
        (data: ImportAssignmentEntitiesFileResponse) => {
          this.file = files[0];
          this.uploadFileIcon = this.file.name.split('.').pop()?.toUpperCase() || 'XLSX';
          this.isLoading = false;
          this.validationErrors = data.validationErrors;
          this.errorRecrodCount = new Set(data.validationErrors.map(error => error.line)).size;
          this.validItems = data.validItems;
          let successMessageByType: string[] = [];
          groupByWithCount(this.validItems, item => item.type).forEach((count, key) => {
            successMessageByType.push(`${count} ${ProductTypes[key]}${count > 1 ? 's' : ''}`);
          });
          this.successMessage =
            successMessageByType.join(' and ') || `0 ${ProductTypes[this.dialogRef.config.data.productType]}`;

          this.cd.detectChanges();
        },
        () => {
          this.isLoading = false;
          this.cd.detectChanges();
        }
      );
  }

  public onDeleteFile(): void {
    this.file = null;
  }

  public showValidationErrorsDialog(): void {
    this.cnhDialog.open(this.validationErrorsDialogRef, {
      width: CnhDialogSize.L
    });
  }

  public gridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'Row',
        field: 'line',
        minWidth: 80,
        maxWidth: 80,
        suppressMenu: true
      },
      {
        headerName: 'Description',
        field: 'message',
        minWidth: 220,
        suppressMenu: true
      },
      {
        headerName: 'Configuration Name',
        field: 'configurationName',
        tooltipField: 'configurationName',
        minWidth: 200,
        suppressMenu: true
      }
    ],
    rowModelType: 'clientSide',
    pagination: false
  };

  ExportToCSV() {
    const date = new Date();
    const formattedDate = `${(date.getMonth() + 1).toString().padStart(2, '0')}${date
      .getDate()
      .toString()
      .padStart(2, '0')}${date.getFullYear()}`;
    const formattedTime = `${date.getHours().toString().padStart(2, '0')}${date
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    const fileName = `ValidationErrors_${formattedDate}_${formattedTime}.csv`;

    this.validationErrorGrid.gridApi.exportDataAsCsv({ fileName });
  }
}
