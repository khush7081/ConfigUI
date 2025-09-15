import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Injector,
  OnDestroy,
  OnInit,
  QueryList,
  TemplateRef,
  ViewChild,
  ViewChildren
} from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CnhToastComponent } from '@cnh/design-system/kit/components/toast';
import { DEVICE_TYPES, DUTIES, DUTY_CONDITIONS, PARAMETER_TYPES_DUTY_OPTIONS } from '@constants/profiles.constants';
import { GridOptions, GridReadyEvent, RowNode } from 'ag-grid-community';
import { IconActionsCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { CnhPanelMenu, CnhPanelMenuItem } from '@cnh/design-system/kit/components/panel-menu';
import { DeleteMessageData, InputOption, PanelMenuOption } from '@interfaces/general.interface';
import { token } from '../../setup-profile/setup-profile.component';
import { DEFAULT_GRID_SETTINGS } from '@constants/grid.constants';
import { Parameter } from '../../../../../parameters/services/parameters.models';
import { Message, MessageService } from '@cnh/design-system/api';
import { DutyRowData } from '@interfaces/grid.interface';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgGridTemplateComponent } from '../../../../../../shared/ui/ag-grid/ag-grid-template.component';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { ConfirmationDialogComponent } from '../../../../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { ActivatedRoute, Router } from '@angular/router';
import { getMessageDisplayTime } from '../../../../../../utils/utils';

@Component({
  selector: 'cpm-duty-step',
  templateUrl: './duty-step.component.html',
  styleUrls: ['./duty-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DutyStepComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('panelMenu') panelMenu!: CnhPanelMenu;
  @ViewChild('dutyDialogRef') dutyDialogRef!: TemplateRef<CnhDialog>;
  @ViewChildren('dutyGrids') dutyGrids!: QueryList<AgGridTemplateComponent>;
  public form!: UntypedFormGroup;
  public generalInfoForm!: UntypedFormGroup;
  public readonlyMode: boolean = false;
  public dutyOptions: PanelMenuOption[] = DUTIES.filter((_, idx) => idx !== 1);
  public selectedOption: CnhPanelMenuItem = this.dutyOptions[0];
  public parameterTypes: InputOption[] = PARAMETER_TYPES_DUTY_OPTIONS;
  public parameterOptions: Parameter[] = [];
  public conditionTypes = DUTY_CONDITIONS;
  public deviceType: string = '';
  public dutyForm: UntypedFormGroup = new UntypedFormGroup({
    id: new UntypedFormControl(null, [Validators.required]),
    source: new UntypedFormControl('can', [Validators.required]),
    condition: new UntypedFormControl(null, [Validators.required]),
    value: new UntypedFormControl(null, [Validators.required])
  });
  private editedDutyIndex: number | null = null;
  public editMode: boolean = false;
  public gridOptions: GridOptions = {
    pagination: false,
    domLayout: 'autoHeight',
    rowModelType: 'clientSide',
    onGridReady: (event: GridReadyEvent) => {
      event.columnApi?.setColumnVisible('actions', !this.readonlyMode);
      event.api?.sizeColumnsToFit();
    },
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef,
      suppressMenu: true,
      cellClass: 'ag-cell-border'
    },
    columnDefs: [
      {
        headerName: 'Parameter Type',
        field: 'source',
        valueFormatter: params => PARAMETER_TYPES_DUTY_OPTIONS.find(({ value }) => value === params.value)!.label,
        minWidth: 260
      },
      {
        headerName: 'Parameter Name',
        field: 'id',
        valueFormatter: params => {
          const parameter: Parameter = this.form
            .get(`${params.data.source}Parameters`)!
            .value.find(({ canId }: { canId: number }) => canId === params.value);

          return parameter?.name || parameter?.displayName || '—';
        },
        minWidth: 378
      },
      {
        headerName: 'Condition',
        field: 'condition',
        valueFormatter: params => this.conditionTypes.find(({ value }) => value === params.value)?.label || '—',
        minWidth: 120
      },
      {
        headerName: 'Value',
        field: 'value',
        headerClass: 'ag-right-aligned-header',
        cellClass: ['ag-right-aligned-cell', 'ag-cell-border'],
        minWidth: 120
      },
      {
        headerName: 'Actions',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        colId: 'actions',
        resizable: false,
        sortable: false,
        minWidth: 84,
        maxWidth: 84,
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: {
          actions: [
            {
              iconName: 'edit-3',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.editedDutyIndex = params!.rowIndex;
                this.editMode = true;
                this.dutyForm.patchValue(params!.data);
                this.showDutyDialog();
              },
              tooltip: {
                text: 'Edit'
              }
            },
            {
              iconName: 'trash-2',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                const removedParamName = this.form
                  .get(`${params?.data.source}Parameters`)!
                  .value.find(({ canId }: { canId: number }) => canId === params?.data.id);

                const removedParamDisplayName = removedParamName?.name || removedParamName?.displayName;

                const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
                  data: {
                    header: 'Remove Duty',
                    message: `Are you sure you want to remove duty for <span class="text-body2-bold">${removedParamDisplayName}</span> from this Duty Profile?`,
                    acceptLabel: 'Yes, I Confirm'
                  }
                });

                dialogRef.closed.subscribe(data => {
                  if (data) {
                    const messageData: DeleteMessageData<{ id: number }> = {
                      deletedItem: params?.data,
                      position: params!.rowIndex
                    };

                    params?.api.applyTransaction({ remove: [params?.node.data] });

                    const rowData: DutyRowData[] = [];

                    params?.api.forEachNode((node: RowNode) => {
                      rowData.push(node.data);
                    });

                    this.form.patchValue({
                      duties: {
                        ...this.form.value.duties,
                        [(this.selectedOption as PanelMenuOption).value]: rowData
                      }
                    });

                    this.showRemoveMessage(messageData);
                    params?.api.sizeColumnsToFit();
                    this.updateBadgeCount();
                  }
                });
              },
              tooltip: {
                text: 'Remove from Profile',
                positionLeft: -52
              }
            }
          ]
        }
      }
    ]
  };
  private unsubscribeAll: Subject<void> = new Subject();
  private initialForm!: { [key: string]: DutyRowData };

  constructor(
    private cd: ChangeDetectorRef,
    private messageService: MessageService,
    private injector: Injector,
    private cnhDialog: CnhDialog,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const { form, generalInfoForm, readonlyMode } = this.injector.get(token);

    this.form = form;
    this.updateBadgeCount();
    this.generalInfoForm = generalInfoForm;
    this.deviceType = this.generalInfoForm.getRawValue().deviceType;
    this.readonlyMode = readonlyMode;
    this.initialForm = { ...this.dutyForm.value };
    if (this.deviceType !== DEVICE_TYPES.CM1X)
      this.dutyOptions = this.dutyOptions.filter(dutyItem => dutyItem.value !== 'AG_LONG_IDLE');

    this.form.valueChanges.pipe(takeUntil(this.unsubscribeAll)).subscribe(() => {
      this.dutyGrids.forEach((item: AgGridTemplateComponent) => {
        item.gridApi?.setRowData(this.form.value.duties[item.gridName]);
      });

      this.cd.detectChanges();
    });

    this.form.controls.longIdleThresholdSec.markAsUntouched();
    this.form.controls.longIdleThresholdSec.markAsPristine();

    this.observeQueryParams();
  }

  ngAfterViewInit(): void {
    this.panelMenu?.selectMenuItem(this.selectedOption);
  }

  public addDuty(): void {
    this.dutyForm.markAllAsTouched();

    Object.values(this.dutyForm.controls).forEach(control => {
      control.markAsDirty();
    });

    if (this.dutyForm.invalid) {
      return;
    }

    let currentDuties;

    if (this.form.value.duties[(this.selectedOption as PanelMenuOption).value]) {
      currentDuties = [
        { ...this.dutyForm.value },
        ...this.form.value.duties[(this.selectedOption as PanelMenuOption).value]
      ];
    } else {
      currentDuties = [{ ...this.dutyForm.value }];
    }

    if (typeof this.editedDutyIndex === 'number') {
      currentDuties = [...this.form.value.duties[(this.selectedOption as PanelMenuOption).value]];
      currentDuties[this.editedDutyIndex] = { ...this.dutyForm.value };
    }

    const duties = {
      ...this.form.value.duties,
      [(this.selectedOption as PanelMenuOption).value]: currentDuties
    };

    this.form.patchValue({ duties });
    this.updateBadgeCount();

    this.showSuccessMessage(
      typeof this.editedDutyIndex === 'number'
        ? `Changes for ${this.selectedOption.label} Duty have been saved!`
        : `New ${this.selectedOption.label} Duty has been added!`
    );
    this.editedDutyIndex = null;
    this.cnhDialog.closeAll();
  }

  public updateBadgeCount() {
    const duties = this.form.value.duties;
    if (Object.keys(duties).length) {
      Object.keys(duties).forEach((key: string) => {
        this.dutyOptions.forEach(item => {
          if (item.value === key) item.badgeCount = duties[key].length;
        });
      });
    } else {
      this.dutyOptions.forEach(item => {
        item.badgeCount = 0;
      });
    }
  }

  public showDutyDialog(): void {
    this.parameterTypes =
      this.deviceType === DEVICE_TYPES.CM1X ? [PARAMETER_TYPES_DUTY_OPTIONS[0]] : PARAMETER_TYPES_DUTY_OPTIONS;

    this.setParameterOptions();

    const dialogRef = this.cnhDialog.open(this.dutyDialogRef, {
      width: CnhDialogSize.S
    });

    dialogRef.closed.subscribe(() => {
      this.editMode = false;
      this.dutyForm.reset(this.initialForm);
    });
  }

  public setParameterOptions(): void {
    this.parameterOptions = this.form.value[`${this.dutyForm.value.source}Parameters`]
      .filter((parameter: Parameter) => parameter.userVisible)
      .map((parameter: Parameter) => ({
        ...parameter,
        name: parameter.name || parameter.displayName
      }));
  }

  public updateNumericField({ value }: { value: number }, field: string): void {
    this.dutyForm.patchValue({ [field]: value });
  }

  public updateLongIdleThresholdSec({ value }: { value: number }): void {
    this.form.patchValue({ longIdleThresholdSec: value });
    this.form.controls.longIdleThresholdSec.markAsDirty();
    this.form.controls.longIdleThresholdSec.markAsTouched();
  }

  public undoDeletion(toastRef: CnhToastComponent, data: DeleteMessageData<any>): void {
    const selectedDuty: Parameter[] = [...this.form.value.duties[(this.selectedOption as PanelMenuOption).value]];

    selectedDuty.splice(data.position, 0, data.deletedItem);

    this.form.patchValue({
      duties: {
        ...this.form.value.duties,
        [(this.selectedOption as PanelMenuOption).value]: selectedDuty
      }
    });

    this.hideMessage(toastRef, data.deletedItem.id);
  }

  public hideMessage(toastRef: CnhToastComponent, key: number): void {
    toastRef.messages = toastRef.messages.filter((message: Message) => message.data.deletedItem.id !== key);
    toastRef['cd'].detectChanges();
  }

  public onChangeDutyOption(option: CnhPanelMenuItem): void {
    this.router.navigate([], {
      queryParams: {
        ...this.route.snapshot.queryParams,
        duty: option.path
      },
      relativeTo: this.route
    });
    this.selectedOption = option;
  }

  private observeQueryParams(): void {
    this.route.queryParams.pipe(takeUntil(this.unsubscribeAll)).subscribe(({ duty }) => {
      const dutyOption = this.dutyOptions.find(item => item.path === duty) || this.dutyOptions[0];

      this.selectedOption = dutyOption;
      this.panelMenu?.selectMenuItem(dutyOption);
    });
  }

  private showRemoveMessage(data: DeleteMessageData<{ id: number }>): void {
    const allParameters: Parameter[] = [
      ...this.form.value.canParameters,
      ...this.form.value.signalParameters,
      ...this.form.value.complexParameters
    ];

    const matchedParam = allParameters.find((param: Parameter) => param.canId === data.deletedItem.id);

    const parameterName = matchedParam?.name || matchedParam?.displayName;

    const message = `Duty for ${parameterName} has been removed from this Duty Profile!`;

    this.messageService.add({
      key: 'duty-toast',
      severity: 'success',
      summary: message,
      life: getMessageDisplayTime(message),
      data
    });
  }

  private showSuccessMessage(summary: string): void {
    this.messageService.add({
      key: 'duty-toast',
      severity: 'success',
      summary,
      contentStyleClass: 'toast-message-only',
      life: getMessageDisplayTime(summary)
    });
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
    this.panelMenu.dataSource = [];
  }
}
