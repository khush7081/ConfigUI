import { Component, ElementRef, Input, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MessageService, MenuItem, Message } from '@cnh/design-system/api';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { DeleteMessageData } from '@interfaces/general.interface';
import { GridOptions } from 'ag-grid-community';
import { IconActionsCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { ImportParamtersFileResponse } from '../../../services/import-parameters-file.models';
import { Files, Parameter } from '../../../services/parameters.models';
import { ParametersService } from '../../../services/parameters.service';
import { ConfirmationDialogComponent } from '../../../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { CnhToastComponent } from '@cnh/design-system/kit/components/toast';
import { ViewParameterDialogComponent } from '../../../../../shared/ui/dialogs/view-parameter-dialog/view-parameter-dialog.component';
import { AddExistingTemplateParametersDialogComponent } from '../../../../../shared/ui/dialogs/add-existing-template-parameters-dialog/add-existing-template-parameters-dialog.component';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { NUMERIC_COLUMN_FILTER_OPTIONS } from '@constants/filters.constants';
import { getMessageDisplayTime } from '../../../../../utils/utils';

@Component({
  selector: 'cpm-template-form',
  templateUrl: './template-form.component.html',
  styleUrls: ['./template-form.component.scss']
})
export class TemplateFormComponent implements OnDestroy {
  @ViewChild('addParameterOptions') addParameterOptions!: ElementRef;
  @ViewChild('uploadFileDialogRef') uploadFileDialogRef!: TemplateRef<CnhDialog>;
  @Input() readonlyMode!: boolean;
  @Input() templateForm!: UntypedFormGroup;
  @Input() type!: string;
  public detailsParameter!: Parameter;
  public paramsMenuItems: MenuItem[] = [
    { label: 'From existing list', command: () => this.openParamsModal() },
    { label: 'Import parameters', command: () => this.openFileUploadDialog() }
  ];
  private unsubscribeAll: Subject<void> = new Subject();
  public canParamsGridConfig: GridOptions = {
    rowModelType: 'clientSide',
    columnDefs: [
      {
        headerName: 'CAN Parameter Name',
        field: 'name',
        minWidth: 200
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        minWidth: 200
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 180
      },
      {
        headerName: 'Message',
        field: 'canmsgid',
        minWidth: 150
      },
      {
        headerName: 'Line (Bus)',
        field: 'line',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agSetColumnFilter',
        minWidth: 110
      },
      {
        headerName: 'Bit Length',
        field: 'bitlen',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 90
      },
      {
        headerName: 'Start Bit',
        field: 'startbit',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 90
      },
      {
        headerName: 'Resolution',
        field: 'resolution',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 90
      },
      {
        headerName: 'Offset',
        field: 'offset',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 90
      },
      {
        headerName: 'Actions',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        resizable: false,
        menuTabs: [],
        sortable: false,
        minWidth: 100,
        maxWidth: 100,
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: {
          actions: [
            {
              iconName: 'eye',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.cnhDialog.open(ViewParameterDialogComponent, {
                  width: CnhDialogSize.M,
                  data: params?.data
                });
              },
              tooltip: {
                text: 'View details',
                positionLeft: -31
              }
            },
            {
              iconName: 'trash-2',
              isHidden: () => this.readonlyMode,
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
                  data: {
                    header: 'Remove CAN Parameter',
                    message: `Are you sure you want to remove <span class="text-body2-bold">${params?.data.name}</span> from this Template?`,
                    acceptLabel: 'Yes, Remove'
                  }
                });

                dialogRef.closed.subscribe(data => {
                  if (data) {
                    const messageData: DeleteMessageData<Parameter> = {
                      deletedItem: params?.data,
                      position: params!.rowIndex,
                      type: 'parameters'
                    };
                    const parameters: Parameter[] = this.templateForm.value.parameters.filter(
                      (param: Parameter) => param.id !== params?.data.id
                    );
                    this.templateForm.patchValue({ parameters });
                    this.showMessageAfterDeleting(messageData);
                    params?.api.sizeColumnsToFit();
                  }
                });
              },
              tooltip: {
                text: 'Delete',
                positionLeft: -15
              }
            }
          ]
        }
      }
    ]
  };

  public signalParamsGridConfig: GridOptions = {
    rowModelType: 'clientSide',
    columnDefs: [
      {
        headerName: 'Super Signal Parameter Name',
        field: 'name',
        pinned: 'left',
        minWidth: 200,
        hide: true
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        minWidth: 200
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 180
      },
      {
        headerName: 'URI',
        field: 'uri',
        minWidth: 230
      },
      {
        headerName: 'Sub-Payload',
        field: 'payloadpath',
        minWidth: 120
      },
      {
        headerName: 'Parameter',
        field: 'parameter',
        minWidth: 120
      },
      {
        headerName: 'Value Type',
        field: 'valueType',
        minWidth: 120,
        hide: true
      },
      {
        headerName: 'Raw Unit Code',
        field: 'unitCode',
        hide: true,
        minWidth: 140,
        width: 140
      },
      {
        headerName: 'Sampling Frequency',
        field: 'samplingFrequency',
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 120,
        hide: true
      },
      {
        headerName: 'Used in Template',
        field: 'usedInTemplate',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        hide: true,
        minWidth: 120
      },
      {
        headerName: 'Actions',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        resizable: false,
        menuTabs: [],
        sortable: false,
        minWidth: 100,
        maxWidth: 100,
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: {
          actions: [
            {
              iconName: 'eye',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.cnhDialog.open(ViewParameterDialogComponent, {
                  width: CnhDialogSize.M,
                  data: params?.data
                });
              },
              tooltip: {
                text: 'View details',
                positionLeft: -31
              }
            },
            {
              iconName: 'trash-2',
              isHidden: () => this.readonlyMode,
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
                  data: {
                    header: 'Remove Super Signal Parameter',
                    message: `Are you sure you want to remove <span class="text-body2-bold">${params?.data.name}</span> from this Template?`,
                    acceptLabel: 'Yes, Remove'
                  }
                });

                dialogRef.closed.subscribe(data => {
                  if (data) {
                    const messageData: DeleteMessageData<Parameter> = {
                      deletedItem: params?.data,
                      position: params!.rowIndex,
                      type: 'parameters'
                    };
                    const parameters: Parameter[] = this.templateForm.value.parameters.filter(
                      (param: Parameter) => param.id !== params?.data.id
                    );
                    this.templateForm.patchValue({ parameters });
                    this.showMessageAfterDeleting(messageData);
                    params?.api.sizeColumnsToFit();
                  }
                });
              },
              tooltip: {
                text: 'Delete',
                positionLeft: -15
              }
            }
          ]
        }
      }
    ]
  };

  constructor(
    private messageService: MessageService,
    public parametersService: ParametersService,
    private cnhDialog: CnhDialog
  ) {}

  public openParamsModal(): void {
    const dialogRef = this.cnhDialog.open(AddExistingTemplateParametersDialogComponent, {
      width: CnhDialogSize.L,
      data: {
        currentParamsType: this.type === 'CAN' ? PARAMETERS_TYPES.can : PARAMETERS_TYPES.signal,
        selectedParameters: [...this.templateForm.value.parameters]
      }
    });

    dialogRef.closed.subscribe(parameters => {
      if (parameters && (parameters as Parameter[]).length) {
        this.addParameterTemplates(parameters as Parameter[]);
      }
    });
  }

  public addParameterTemplates(parameters: Parameter[]): void {
    this.templateForm.patchValue({ parameters: [...this.templateForm.value.parameters, ...parameters] });
    this.showMessage(
      `${parameters.length} ${this.type} ${parameters.length === 1 ? 'Parameter was' : 'Parameters were'} added`
    );
  }

  public hideMessage(toastRef: CnhToastComponent, key: number): void {
    toastRef.messages = toastRef.messages.filter((message: Message) => message.data.deletedItem.id !== key);
    toastRef['cd'].detectChanges();
  }

  public openFileUploadDialog(): void {
    const dialogRef = this.cnhDialog.open(this.uploadFileDialogRef, {
      width: CnhDialogSize.L
    });

    dialogRef.closed.subscribe(() => this.onCancelFileUploadDialog());
  }

  public successRecords: any[] = [];
  public displayFileUpload: boolean = true;
  public files: Array<Files> = [];
  public form: UntypedFormGroup = new UntypedFormGroup({
    fileList: new UntypedFormControl([], [Validators.required]),
    parameters: new UntypedFormControl([]),
    validationErrors: new UntypedFormControl([])
  });

  public fileUpload(data: ImportParamtersFileResponse) {
    this.displayFileUpload = false;
    this.successRecords = data.validItems.items.map(item => item.item) as Parameter[];
    this.form.patchValue({
      parameters: this.successRecords,
      validationErrors: data.validationErrors.errors
    });
  }

  public removeFile(): void {
    this.displayFileUpload = true;
    this.files = [];
    this.successRecords = [];
    this.form.controls['fileList'].setValue([]);
  }

  public onImportData(): void {
    if (this.successRecords.length > 0) {
      this.parametersService
        .createCanParameterTemplates(this.successRecords)
        .pipe(takeUntil(this.unsubscribeAll))
        .subscribe(parameters => {
          const formParameters = [...this.templateForm.value.parameters, ...parameters];
          this.templateForm.controls['parameters'].setValue(formParameters);
          this.cnhDialog.closeAll();
          this.showMessage(
            `${parameters.length} ${this.type} ${parameters.length === 1 ? 'Parameter was' : 'Parameters were'} added`
          );
        });
    }
  }

  public onCancelFileUploadDialog(): void {
    this.displayFileUpload = true;
    this.successRecords = [];
    this.form.reset();
  }

  public undoDeletion(toastRef: CnhToastComponent, data: DeleteMessageData<Parameter>): void {
    const selectedParams: Parameter[] = [...this.templateForm.value[data.type!]];

    selectedParams.splice(data.position, 0, data.deletedItem);
    this.templateForm.patchValue({ [data.type!]: selectedParams });
    this.hideMessage(toastRef, data.deletedItem.id as number);
  }

  private showMessageAfterDeleting(data: DeleteMessageData<Parameter>): void {
    const message = `${data.deletedItem.name} has been removed from the template!`;

    this.messageService.add({
      severity: 'success',
      key: 'delete-template-toast',
      summary: message,
      life: getMessageDisplayTime(message),
      data
    });
  }

  private showMessage(summary: string): void {
    this.messageService.add({
      severity: 'success',
      key: 'template-toast',
      life: getMessageDisplayTime(summary),
      summary
    });
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }
}
