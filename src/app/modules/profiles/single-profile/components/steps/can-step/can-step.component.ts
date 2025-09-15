import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Injector,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { CnhToastComponent } from '@cnh/design-system/kit/components/toast';
import {
  ColDef,
  ColumnApi,
  GridOptions,
  GridReadyEvent,
  ICellRendererParams,
  ValueFormatterParams
} from 'ag-grid-community';
import { Observable, Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { MenuItem, Message, MessageService } from '@cnh/design-system/api';
import { ParametersTabs, TabsEvent } from '@interfaces/tabs.interface';
import { DomainType, PARAMETERS_TYPES, PROFILE_CREATION_TABS } from '@constants/general.constants';
import { IconActionsCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import {
  CellRendererEvent,
  CheckboxCellRendererParams,
  IconAction,
  IconActionsCellRendererParams
} from '@interfaces/cell-renderer.interface';
import { CheckboxCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/checkbox-cell-renderer/checkbox-cell-renderer.component';
import { ParametersService } from '../../../../../parameters/services/parameters.service';
import { Parameter } from '../../../../../parameters/services/parameters.models';
import { DeleteMessageData, Metric, ProfileParametersType } from '@interfaces/general.interface';
import { RemovedDuty } from '@interfaces/grid.interface';
import { token } from '../../setup-profile/setup-profile.component';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DEVICE_TYPES, PROFILE_PARAMETERS_TYPES, SHARED_DATA_EVENTS } from '@constants/profiles.constants';
import {
  checkIfComplexParamHasCanId,
  getArtifactId,
  getComplexParamsWithCanId,
  getDutyQueryParams,
  getSortedDuties,
  showCanDutyLink,
  updatedLinkedParamId
} from '../../../../profiles-utils/profiles-utils';
import { SharedDataService } from '../../../../../../shared/services/shared-data/shared-data.service';
import { CanParameterFormComponent } from '../../../../../parameters/details/components/can-parameter-form/can-parameter-form.component';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { ConfirmationDialogComponent } from '../../../../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { ViewParameterDialogComponent } from '../../../../../../shared/ui/dialogs/view-parameter-dialog/view-parameter-dialog.component';
import { AddExistingParametersDialogComponent } from '../../../../../../shared/ui/dialogs/add-existing-can-parameters-dialog/add-existing-parameters-dialog.component';
import { CopyDialogComponent } from '../../../../../../shared/ui/dialogs/copy-dialog/copy-dialog.component';
import { ComplexParameterFormComponent } from '../../../../../parameters/details/components/complex-parameter-form/complex-parameter-form.component';
import { AddParametersFromTemplateDialogComponent } from '../../../../../../shared/ui/dialogs/add-parameters-from-template-dialog/add-parameters-from-template-dialog.component';
import {
  CONFIGURATION_SETUP_SIGNAL_PARAMETERS,
  CONFIGURATION_SETUP_CAN_PARAMETERS,
  CONFIGURATION_SETUP_COMPLEX_PARAMETERS,
  PER_PAGE_OPTIONS
} from '@constants/grid.constants';
import { LinkCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/link-cell-renderer/link-cell-renderer.component';
import { clientGridBlankRowSorting, getMessageDisplayTime } from 'src/app/utils/utils';
import { Artifact, ProfileSelection } from '../../../../services/profiles.model';
import { AgGridTemplateComponent } from 'src/app/shared/ui/ag-grid/ag-grid-template.component';

@Component({
  selector: 'cpm-can-step',
  templateUrl: './can-step.component.html',
  styleUrls: ['./can-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CanStepComponent implements OnInit, OnDestroy {
  @ViewChild('canParamGrid') canParamGrid!: AgGridTemplateComponent;
  @ViewChild('removeLinkedDutyDialogRef') removeLinkedDutyDialogRef!: TemplateRef<CnhDialog>;
  @ViewChild('editParameterDialogRef') editParameterDialogRef!: TemplateRef<CnhDialog>;
  public flow!: string;
  public artifacts!: Artifact[];
  public detailsParameter!: Parameter;
  public form!: UntypedFormGroup;
  public paramsMenuItems: MenuItem[] = [
    {
      label: 'From existing list',
      command: () => this.openParamsModal()
    },
    {
      label: 'From template',
      command: () => this.openTemplateDialog()
    },
    {
      label: 'Create new',
      command: () => this.openEditParameterDialog()
    }
  ];
  public readonlyMode: boolean = false;
  public removedParameter: Parameter | null = null;
  public parameter!: Parameter | null;
  public tabs: ParametersTabs[] = [];
  public activeTabIndex: number = 0;
  public editParamMode: boolean = false;
  public confirmRemoveLinkedParam: boolean = false;
  public parameterChanged: Subject<void> = new Subject<void>();
  public unsubscribeAll: Subject<void> = new Subject<void>();
  public gridParams!: IconActionsCellRendererParams | CheckboxCellRendererParams | undefined;
  @ViewChild('parameterForm', { static: false })
  protected parameterForm!: CanParameterFormComponent | ComplexParameterFormComponent;
  protected createdParamsIds: number[] = [];
  protected canArtifactStatus!: string;
  protected parameterFormData!: Parameter | null;
  public deviceType: string = '';
  public isLoading: boolean = false;
  protected parametersGridActionsColumn: ColDef = {
    colId: 'actions',
    headerName: 'Actions',
    headerClass: 'ag-right-aligned-header',
    cellClass: 'ag-right-aligned-cell',
    resizable: false,
    menuTabs: [],
    sortable: false,
    pinned: 'right',
    minWidth: 156,
    maxWidth: 156,
    cellRenderer: IconActionsCellRendererComponent,
    cellRendererParams: {
      actions: [
        {
          iconName: 'eye',
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) =>
            this.openViewParameterDialog({ params }),
          tooltip: {
            text: 'View details',
            positionLeft: -31
          }
        },
        {
          iconName: 'copy',
          isHidden: () => this.readonlyMode,
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) =>
            this.openCopyParameterDialog({ params }),
          tooltip: {
            text: 'Copy'
          }
        },
        {
          iconName: 'edit-3',
          isHidden: () => this.readonlyMode,
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
            this.editParamMode = true;
            this.gridParams = params;
            this.parameter = params?.data;
            if (this.parameter?.userVisible) {
              this.allowEditUserVisible =
                this.checkLinkedDuties('userVisible', params) || this.checkLinkedoperandsComplex('userVisible', params);
            }

            this.openEditParameterDialog();
          },
          tooltip: {
            text: 'Edit'
          }
        },
        {
          iconName: 'trash-2',
          isHidden: () => this.readonlyMode,
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => this.removeParameter({ params }),
          tooltip: {
            text: 'Remove from Profile',
            positionLeft: -52
          }
        }
      ]
    }
  };

  public canParamsGridConfig: GridOptions = {
    rowModelType: 'clientSide',
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    columnDefs: [
      {
        headerName: 'Param Id',
        field: 'canId',
        valueFormatter: (params: ValueFormatterParams) => (params.value < 0 ? '—' : params.value),
        pinned: 'left',
        minWidth: 100
      },
      {
        headerName: 'CAN Parameter Name',
        field: 'name',
        minWidth: 235,
        comparator: (valueA, valueB) => {
          return clientGridBlankRowSorting(valueA, valueB);
        },
        cellRenderer: LinkCellRendererComponent,
        cellRendererParams: (rowParams: ICellRendererParams) => ({
          iconName: 'link-2',
          label: rowParams.data.name || '—',
          command: () => this.goToDuty(rowParams.data.canId),
          tooltip: {
            text: 'Go to: Duty Profile'
          },
          visible: showCanDutyLink(this.form.value.duties, rowParams.data.canId) && this.flow !== 'create'
        })
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        comparator: (valueA: string, valueB: string) => {
          return clientGridBlankRowSorting(valueA, valueB);
        },
        minWidth: 235
      },
      ...CONFIGURATION_SETUP_CAN_PARAMETERS,
      {
        headerName: 'Line (Bus)',
        field: 'line',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agSetColumnFilter',
        minWidth: 104,
        maxWidth: 104
      },
      this.getCheckboxCellRendererColumn('MH Visible', 'mhVisible'),
      this.getCheckboxCellRendererColumn('User Visible', 'userVisible'),
      {
        ...this.parametersGridActionsColumn,
        cellRendererParams: {
          ...this.parametersGridActionsColumn.cellRendererParams,
          actions: [
            ...this.parametersGridActionsColumn.cellRendererParams.actions.filter(
              (_: IconAction, i: number) => i !== 3
            ),
            {
              iconName: 'trash-2',
              isHidden: () => this.readonlyMode,
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.removeParameter({ params });
              },
              tooltip: {
                text: 'Remove from Profile',
                positionLeft: -52
              }
            }
          ]
        }
      }
    ],
    onGridReady: ({ columnApi }: GridReadyEvent) => {
      columnApi.setColumnVisible('mhVisible', this.deviceType !== DEVICE_TYPES.CM1X);
      this.sizeActionColumnToFit(columnApi);
    }
  };

  public signalParamsGridConfig: GridOptions = {
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    rowModelType: 'clientSide',
    columnDefs: [
      {
        headerName: 'Param Id',
        field: 'canId',
        valueFormatter: (params: ValueFormatterParams) => (params.value < 0 ? '—' : params.value),
        pinned: 'left',
        minWidth: 100
      },
      {
        headerName: 'Signal Parameter Name',
        field: 'name',
        comparator: (valueA: string, valueB: string) => {
          return clientGridBlankRowSorting(valueA, valueB);
        },
        minWidth: 195,
        cellRenderer: LinkCellRendererComponent,
        cellRendererParams: (rowParams: ICellRendererParams) => ({
          iconName: 'link-2',
          label: rowParams.data.name || '—',
          command: () => this.goToDuty(rowParams.data.canId),
          tooltip: {
            text: 'Go to: Duty Profile'
          },
          visible: showCanDutyLink(this.form.value.duties, rowParams.data.canId)
        })
      },
      ...CONFIGURATION_SETUP_SIGNAL_PARAMETERS,
      this.getCheckboxCellRendererColumn('User Visible', 'userVisible'),
      {
        ...this.parametersGridActionsColumn,
        cellRendererParams: {
          ...this.parametersGridActionsColumn.cellRendererParams,
          actions: [
            ...this.parametersGridActionsColumn.cellRendererParams.actions.filter(
              (_: IconAction, i: number) => i !== 3
            ),
            {
              iconName: 'trash-2',
              isHidden: () => this.readonlyMode,
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.removeParameter({ params });
              },
              tooltip: {
                text: 'Remove from Profile',
                positionLeft: -52
              }
            }
          ]
        }
      }
    ],
    onGridReady: ({ columnApi }: GridReadyEvent) => {
      columnApi.setColumnVisible('mhVisible', this.deviceType !== DEVICE_TYPES.CM1X);
      this.sizeActionColumnToFit(columnApi);
    }
  };

  public complexParamsGridConfig: GridOptions = {
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    rowModelType: 'clientSide',
    columnDefs: [
      {
        headerName: 'Param Id',
        field: 'canId',
        valueFormatter: (params: ValueFormatterParams) => (params.value < 0 ? '—' : params.value),
        minWidth: 120,
        pinned: 'left'
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        minWidth: 250,
        cellRenderer: LinkCellRendererComponent,
        cellRendererParams: (rowParams: ICellRendererParams) => ({
          iconName: 'link-2',
          label: rowParams.data.displayName || '—',
          command: () => this.goToDuty(rowParams.data.canId),
          tooltip: {
            text: 'Go to: Duty Profile'
          },
          visible: showCanDutyLink(this.form.value.duties, rowParams.data.canId)
        })
      },
      ...CONFIGURATION_SETUP_COMPLEX_PARAMETERS,
      {
        headerName: 'Operand A Name',
        field: 'operandA.name',
        valueGetter: params =>
          [...this.form.value.canParameters, ...this.form.value.signalParameters].find(
            parameter => parameter.canId === params.data.operandA.id
          )?.displayName,
        minWidth: 230,
        filterParams: {
          filterOptions: ['contains']
        }
      },
      {
        headerName: 'Operand B Name',
        field: 'operandB.name',
        valueGetter: params =>
          [...this.form.value.canParameters, ...this.form.value.signalParameters].find(
            parameter => parameter.canId === params.data.operandB.id
          )?.displayName,
        minWidth: 230,
        filterParams: {
          filterOptions: ['contains']
        }
      },
      this.getCheckboxCellRendererColumn('User Visible', 'userVisible'),
      {
        ...this.parametersGridActionsColumn,
        cellRendererParams: {
          ...this.parametersGridActionsColumn.cellRendererParams,
          actions: [
            ...this.parametersGridActionsColumn.cellRendererParams.actions.filter(
              (_: IconAction, i: number) => i !== 3
            ),
            {
              iconName: 'trash-2',
              isHidden: () => this.readonlyMode,
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.removeParameter({ params });
              },
              tooltip: {
                text: 'Remove from Profile',
                positionLeft: -52
              }
            }
          ]
        }
      }
    ],
    onGridReady: ({ columnApi }: GridReadyEvent) => this.sizeActionColumnToFit(columnApi)
  };
  public allowEditUserVisible!: boolean;

  constructor(
    protected messageService: MessageService,
    public parametersService: ParametersService,
    protected cd: ChangeDetectorRef,
    protected sharedDataService: SharedDataService,
    protected route: ActivatedRoute,
    protected router: Router,
    protected injector: Injector,
    protected cnhDialog: CnhDialog
  ) {}

  get currentParams(): ProfileParametersType {
    return PROFILE_PARAMETERS_TYPES.find(item => this.activeTabIndex === item.id)!;
  }

  get emptyViewLabel(): string {
    return `There are no ${this.currentParams.value === PARAMETERS_TYPES.complex ? 'created' : 'added'} ${
      this.currentParams.name
    } parameters yet`;
  }

  get parameterDialogHeader(): string {
    const createParameterDialogHeader = `Create New ${this.currentParams!.name} Parameter`;
    const editParameterDialogHeader = `Edit ${
      this.currentParams!.value === PARAMETERS_TYPES.complex
        ? this.gridParams?.data.displayName
        : this.gridParams?.data.name
    } ${this.currentParams!.name} Parameter`;

    return this.editParamMode ? editParameterDialogHeader : createParameterDialogHeader;
  }

  public openTemplateDialog(): void {
    const dialogRef = this.cnhDialog.open(AddParametersFromTemplateDialogComponent, {
      width: CnhDialogSize.L,
      data: { currentParams: this.currentParams }
    });

    dialogRef.closed.subscribe(parameters => {
      if (parameters && (parameters as Parameter[]).length) {
        this.generateParameters(parameters as Parameter[]);
      }
    });
  }

  public openEditParameterDialog(): void {
    const dialogRef = this.cnhDialog.open(this.editParameterDialogRef, {
      width: CnhDialogSize.L
    });

    dialogRef.closed.subscribe(() => this.closeEditParamModal());
  }

  public openParamsModal(): void {
    const dialogRef = this.cnhDialog.open(AddExistingParametersDialogComponent, {
      width: CnhDialogSize.L,
      data: {
        currentParamsType: this.currentParams!.value,
        deviceType: this.deviceType
      }
    });

    dialogRef.closed.subscribe(parameters => {
      if (parameters && (parameters as Parameter[]).length) {
        this.generateParameters(parameters as Parameter[]);
      }
    });
  }

  public generateParameters(parameters: Parameter[]): void {
    if (parameters.some(param => param.reportType === 'mavg') && this.deviceType !== DEVICE_TYPES.CM1X) {
      this.showErrorMessage('Report type "Mavg" is only supported for CM1X device.');
      parameters = parameters.filter(param => param.reportType !== 'mavg');
    }

    if (parameters.some(param => param.valueType === 'Text' && param.reportType !== 'last')) {
      this.showErrorMessage('Invalid Parameter : Report Type should be "LAST" for value Type "Text”.');
      parameters = parameters.filter(param => !(param.valueType === 'Text' && param.reportType !== 'last'));
    }

    if ([DEVICE_TYPES.PCM, DEVICE_TYPES.PCMF].includes(this.deviceType)) {
      this.removeComplexIOValues(parameters);
    }

    let highestTempCanId = this.getTempCanIdMaxValue();
    parameters.forEach(param => {
      param.isEdited = true;
      param.canId = highestTempCanId--;
      param.templateId = param.id?.toString();
      param.profile = 'CP';
      param.domain = DomainType.ag;
    });

    //if can or signal is edited than set isEdited to true for complex parameters
    if (this.currentParams!.type !== PARAMETERS_TYPES.complex) {
      parameters = parameters.map(param => {
        getComplexParamsWithCanId(this.form, param.canId!).forEach(complexParam => {
          complexParam.isEdited = true;
        });
        return param;
      });
    }

    this.form.patchValue({
      [this.currentParams!.type]: [...parameters, ...this.form.value[this.currentParams!.type]]
    });
    this.showSuccessMessage(
      `${parameters.length} ${this.currentParams!.name} ${
        parameters.length === 1 ? 'Parameter was' : 'Parameters were'
      } added`
    );
    this.cd.detectChanges();
    this.cnhDialog.closeAll();
  }
  private removeComplexIOValues(parameters: Parameter[]) {
    if (parameters.some(({ engineeredValues, inputType }) => engineeredValues || inputType)) {
      parameters.forEach(param => {
        if ('engineeredValues' in param) delete param.engineeredValues;
        if ('inputType' in param) delete param.inputType;
      });
    }
  }

  private getCheckboxCellRendererColumn(headerName: string, field: string): ColDef {
    return {
      headerName,
      field,
      headerClass: 'ag-center-aligned-header',
      cellClass: 'ag-center-aligned-cell',
      filter: 'agSetColumnFilter',
      minWidth: 135,
      maxWidth: 135,
      hide: this.deviceType === DEVICE_TYPES.CM1X,
      cellRenderer: CheckboxCellRendererComponent,
      cellRendererParams: (param: any) => ({
        disabled: () => {
          return (
            this.readonlyMode || this.checkLinkedDuties(field, param) || this.checkLinkedoperandsComplex(field, param)
          );
        },
        tooltip: () => {
          if (this.checkLinkedDuties(field, param) || this.checkLinkedoperandsComplex(field, param)) {
            return this.checkLinkedDuties(field, param)
              ? 'Cannot set User Visible to false. Please unlink this parameter from the Duty Profile first.'
              : 'Cannot set User Visible to false. Please remove this parameter from the Complex Parameter first.';
          } else return '';
        },
        command: () => {
          if (this.flow !== 'create' && param.data.canId) {
            //Either newly added param(articact id updated while generate bulk) or already edited once
            const currentParamArtifactId = getArtifactId(this.artifacts, this.deviceType, param.data.parameterType);
            param.data.isEdited = true;
            getComplexParamsWithCanId(this.form, param.data.canId!, param.data.oldCanId!).forEach(parameter => {
              parameter.isEdited = true;
            });

            if (param.data.artifactId !== currentParamArtifactId) {
              param.data.artifactId = currentParamArtifactId;
              const maxCanId = this.getTempCanIdMaxValue();
              updatedLinkedParamId(param.data.canId, maxCanId, this.form);
              param.data.oldCanId = param.data.canId;
              param.data.canId = maxCanId;
            }
          }
        }
      })
    };
  }

  private sizeActionColumnToFit(columnApi: ColumnApi): void {
    if (this.readonlyMode) {
      columnApi.getColumn('actions')?.setColDef(
        {
          ...this.parametersGridActionsColumn,
          minWidth: 75,
          maxWidth: 75
        },
        null
      );
    }
  }

  public updateParameterData(parameter: Parameter): void {
    this.parameterFormData = { ...parameter, canId: this.gridParams?.data.canId };
  }

  public closeEditParamModal(): void {
    this.editParamMode = false;
    this.parameter = null;
    this.parameterFormData = null;
    this.allowEditUserVisible = false;
  }

  public updateParameter(body: Parameter): Observable<Parameter> {
    if (this.createdParamsIds.includes(this.gridParams!.data.canId) || this.canArtifactStatus === 'Draft') {
      return this.parametersService.updateParameter(this.gridParams!.data.canId as number, body);
    } else {
      return this.parametersService.createParameter(body);
    }
  }

  public editParameter(): void {
    this.cd.detectChanges();
    this.parameterForm.validateForm();

    if (this.parameterForm.form.invalid) {
      return;
    }
    if (this.parameterFormData) {
      if (this.flow !== 'create') {
        const currentParamArtifactId = getArtifactId(
          this.artifacts,
          this.deviceType,
          this.parameterFormData.parameterType!
        );

        if (this.parameterFormData.artifactId !== currentParamArtifactId) {
          this.parameterFormData.artifactId = currentParamArtifactId;
          const maxCanId = this.getTempCanIdMaxValue();
          updatedLinkedParamId(this.parameterFormData?.canId!, maxCanId, this.form);
          this.parameterFormData.oldCanId = this.parameterFormData.canId;
          this.parameterFormData.canId = maxCanId;
        }
      }
      this.parameterFormData.domain = DomainType.ag;
      this.parameterFormData.profile = 'CP';
      this.parameterFormData.isEdited = true;
      getComplexParamsWithCanId(this.form, this.parameterFormData.canId!, this.parameterFormData.oldCanId!).forEach(
        param => {
          param.isEdited = true;
        }
      );
      this.updateForm(this.gridParams, this.parameterFormData!);
      this.showSuccessMessage(
        `Changes for ${this.currentParams!.name} Parameter ${
          this.currentParams!.value === PARAMETERS_TYPES.complex
            ? this.gridParams?.data.displayName
            : this.gridParams?.data.name
        } have been saved!`
      );
    }
    this.cnhDialog.closeAll();
  }

  public copyParameter(name: string): void {
    const data = {
      ...this.gridParams!.data,
      name,
      canId: this.getTempCanIdMaxValue(),
      displayName: this.currentParams!.value === PARAMETERS_TYPES.complex ? name : this.gridParams!.data.displayName
    };
    this.form.patchValue({
      [this.currentParams!.type]: [data, ...this.form.value[this.currentParams!.type]]
    });

    const message = `Copy of ${
      this.currentParams!.value === PARAMETERS_TYPES.complex
        ? this.gridParams?.data.displayName
        : this.gridParams?.data.name
    } has been created!`;

    this.messageService.add({
      key: 'parameter-toast',
      severity: 'success',
      summary: message,
      life: getMessageDisplayTime(message),
      data
    });
  }

  public createParameter(): void {
    this.cd.detectChanges();
    this.parameterForm.validateForm();

    if (this.parameterForm.form.invalid) {
      return;
    }
    this.parameterFormData!.domain = DomainType.ag;
    this.parameterFormData!.profile = 'CP';
    this.parameterFormData!.canId = this.getTempCanIdMaxValue();
    this.parameterFormData!.isEdited = true;
    getComplexParamsWithCanId(this.form, this.parameterFormData!.canId).forEach(param => {
      param.isEdited = true;
    });
    this.form.patchValue({
      [this.currentParams!.type]: [{ ...this.parameterFormData }, ...this.form.value[this.currentParams!.type]]
    });
    this.cd.detectChanges();
    this.showSuccessMessage(
      `New ${this.currentParams!.name} Parameter ${
        this.currentParams!.value === PARAMETERS_TYPES.complex
          ? this.parameterFormData!.displayName
          : this.parameterFormData!.name
      } has been created!`
    );
    this.cnhDialog.closeAll();
  }

  public undoCopy(data: Parameter): void {
    const parameters = this.form.value[this.currentParams!.type].filter(
      (param: Parameter) => param.canId !== data.canId
    );

    this.form.patchValue({ [this.currentParams!.type]: parameters });
    this.messageService.clear('parameter-toast');
  }

  protected removeParameter({ params }: CellRendererEvent<IconActionsCellRendererParams>): void {
    const { canId } = params?.data;
    const { linkedDuties } = getSortedDuties(this.form.value.duties, canId);

    const linkedComplex = checkIfComplexParamHasCanId(canId, this.form);
    const isLinkedDuties = Object.keys(linkedDuties).length > 0;
    if (isLinkedDuties || linkedComplex) {
      this.messageService.clear();
      this.messageService.add({
        key: 'parameter-toast',
        severity: 'error',
        contentStyleClass: 'toast-message-only',
        summary:
          isLinkedDuties && linkedComplex
            ? 'Both Duty Profile and Complex parameter are linked to this parameter. Remove them before deleting this parameter.'
            : isLinkedDuties
            ? 'Duty Profile is linked to this parameter. Remove the parameter from Duty Profile before deleting this parameter.'
            : linkedComplex
            ? 'Complex parameter is linked to this parameter. Remove the complex parameter before deleting this parameter.'
            : ''
      });
      return;
    }

    this.removedParameter = params?.data;

    const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
      data: {
        header: `Remove ${this.currentParams!.name} Parameter`,
        message: `Are you sure you want to remove <span class="text-body2-bold">${
          this.currentParams!.value === PARAMETERS_TYPES.complex ? params?.data.displayName : params?.data.name
        }</span> from this CAN Profile?`,
        acceptLabel: 'Yes, I Confirm'
      }
    });

    dialogRef.closed.subscribe(data => {
      const paramData = params?.data;
      const currentParamArtifactId = getArtifactId(this.artifacts, this.deviceType, paramData?.parameterType);
      const cleanupAfterDelete = () => {
        const messageData: DeleteMessageData<Parameter> = {
          deletedItem: paramData,
          position: params!.rowIndex,
          type: this.currentParams!.type
        };
        const parameters: Parameter[] = this.form.value[this.currentParams!.type].filter(
          (param: Parameter) => param.canId !== paramData?.canId
        );

        this.form.patchValue({ [this.currentParams!.type]: parameters });
        this.showMessageAfterDeleting(messageData);
        params?.api.sizeColumnsToFit();
      };

      if (data) {
        if (
          (!!currentParamArtifactId && paramData?.artifactId === currentParamArtifactId) ||
          (this.flow === 'create' && paramData?.version === 1)
        ) {
          this.parametersService
            .deleteProfileParameterById(paramData?.canId)
            .pipe(takeUntil(this.unsubscribeAll))
            .subscribe(() => cleanupAfterDelete());
        } else {
          cleanupAfterDelete();
        }
      }
    });
  }

  private openCopyParameterDialog({ params }: CellRendererEvent<IconActionsCellRendererParams>): void {
    this.gridParams = params;

    const dialogRef = this.cnhDialog.open(CopyDialogComponent, {
      width: CnhDialogSize.XS,
      data: {
        header: `Copy ${this.currentParams!.name} Parameter`,
        inputLabel: this.currentParams!.value === PARAMETERS_TYPES.complex ? 'Display Name' : 'Parameter Name',
        inputValue: `Copy of ${
          this.currentParams!.value === PARAMETERS_TYPES.complex ? params?.data.displayName : params?.data.name
        }`
      }
    });

    dialogRef.closed.subscribe(parameterName => {
      if (parameterName) {
        this.copyParameter(parameterName as string);
      }
    });
  }

  public undoDeletion(toastRef: CnhToastComponent, data: DeleteMessageData<Parameter>): void {
    const selectedParams: Parameter[] = [...this.form.value[data.type!]];
    selectedParams.splice(data.position, 0, data.deletedItem);

    this.form.patchValue({ [data.type!]: selectedParams });

    if (data.linkedData && Object.keys(data.linkedData).length) {
      const duties = { ...this.form.value.duties };

      Object.entries(data.linkedData).forEach(([dutyType, dutyValue]: [string, RemovedDuty[]]) => {
        dutyValue.forEach((removedDuty: RemovedDuty) => {
          if (duties[dutyType]) {
            duties[dutyType].splice(removedDuty.position, 0, removedDuty.duty);
          } else {
            duties[dutyType] = [removedDuty.duty];
          }
        });
      });

      this.form.patchValue({ duties });
    }
    this.hideMessage(toastRef, data.deletedItem.canId as number);
  }

  protected openViewParameterDialog({ params }: CellRendererEvent<IconActionsCellRendererParams>): void {
    this.cnhDialog.open(ViewParameterDialogComponent, {
      width: CnhDialogSize.M,
      data: {
        ...params?.data,
        deviceType: this.deviceType,
        operandA: {
          ...params?.data.operandA,
          name: [...this.form.value.canParameters, ...this.form.value.signalParameters].find(
            parameter => parameter.canId === params?.data.operandA?.id
          )?.displayName
        },
        operandB: {
          ...params?.data.operandB,
          name: [...this.form.value.canParameters, ...this.form.value.signalParameters].find(
            parameter => parameter.canId === params?.data.operandB?.id
          )?.displayName
        },
        name: this.currentParams!.value === PARAMETERS_TYPES.complex ? params?.data.displayName : params?.data.name,
        parameterType: this.currentParams!.value
      }
    });
  }

  public hideMessage(toastRef: CnhToastComponent, key: number): void {
    toastRef.messages = toastRef.messages.filter((message: Message) => message.data.deletedItem.canId !== key);
    toastRef['cd'].detectChanges();
  }

  public onCanProfileTabChange($event: TabsEvent): void {
    this.activeTabIndex = $event.index;
  }

  ngOnInit(): void {
    const { form, generalInfoForm, readonlyMode, canArtifactStatus, flow, artifacts } = this.injector.get(token);
    this.artifacts = artifacts;
    this.flow = flow;
    this.form = form;
    this.readonlyMode = readonlyMode;
    this.canArtifactStatus = canArtifactStatus;
    this.deviceType = generalInfoForm.getRawValue().deviceType;
    this.tabs = PROFILE_CREATION_TABS.map(tab => ({
      ...tab,
      disabled:
        this.deviceType !== DEVICE_TYPES.PCM &&
        this.deviceType !== DEVICE_TYPES.PCMF &&
        (tab.value === PARAMETERS_TYPES.signal || tab.value === PARAMETERS_TYPES.complex)
    }));

    if (this.deviceType === DEVICE_TYPES.CM1X) {
      this.form.patchValue({
        signalParameters: [],
        complexParameters: []
      });
    }
    this.sharedDataService
      .getErrorStatusObservable()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(errorStatus => {
        this.isLoading = !errorStatus;
        this.cd.detectChanges();
      });

    this.sharedDataService.data$.pipe(takeUntil(this.unsubscribeAll)).subscribe(data => {
      if (data === SHARED_DATA_EVENTS.RELOAD_CAN) {
        this.canParamGrid?.gridApi.setRowData(this.form.value.canParameters);
        this.cd.detectChanges();
      }
    });
    this.cd.detectChanges();
    this.observeParameterChanges();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  protected showSuccessMessage(summary: string, data?: DeleteMessageData<Parameter | Metric>) {
    this.messageService.add({
      key: 'parameter-toast',
      severity: 'success',
      contentStyleClass: data ? '' : 'toast-message-only',
      life: getMessageDisplayTime(summary),
      summary,
      data
    });
  }

  public goToDuty(id?: number): void {
    const { params, queryParams } = this.route.snapshot;
    const dutyQueryParams = getDutyQueryParams(this.form.value.duties, id || this.removedParameter?.canId!);
    const profiles = this.form.value.profiles.map((item: ProfileSelection) => ({
      ...item,
      selected: true
    }));

    this.form.patchValue({ profiles });
    this.cnhDialog.closeAll();

    setTimeout(() =>
      this.router.navigate(
        [
          `/configurations${this.router.url.includes('edit') ? '/edit' : ''}`,
          params.id || id,
          'version',
          params.version || 1,
          'all',
          this.route.snapshot.params.activerevision,
          this.route.snapshot.params.haspending
        ],
        {
          queryParams: {
            ...queryParams,
            duty: dutyQueryParams,
            step: 'duty'
          }
        }
      )
    );
  }

  public onConfirmRemoveLinkedParam(): void {
    this.confirmRemoveLinkedParam = true;
    this.cnhDialog.closeAll();
  }

  protected updateForm(params: any, data: Parameter) {
    const parameters = [...this.form.value[this.currentParams!.type]];
    const paramIndex = this.form.value[this.currentParams!.type].findIndex(
      (param: Parameter) => param.canId === params.data.canId
    );

    parameters.splice(paramIndex, 1, data);

    this.form.patchValue({ [this.currentParams!.type]: parameters });
  }

  protected showMessageAfterDeleting(data: DeleteMessageData<Parameter>): void {
    const message = {
      summary: `${
        this.currentParams!.value === PARAMETERS_TYPES.complex ? data.deletedItem.displayName : data.deletedItem.name
      } has been removed from the CAN Profile!`
    };

    this.messageService.add({
      key: 'parameter-toast',
      severity: 'success',
      life: getMessageDisplayTime(`${message.summary}`),
      data,
      ...message
    });
  }

  private observeParameterChanges() {
    this.parameterChanged.pipe(debounceTime(300), takeUntil(this.unsubscribeAll)).subscribe(() => {
      this.updateParameter(this.gridParams!.data).subscribe({
        next: (data: Parameter) => {
          this.updateForm(this.gridParams, data);
          let gridData: any[] = [];
          this.gridParams?.api.forEachNode(rowNode => {
            gridData.push(rowNode.data);
          });
          this.canParamGrid?.gridApi.setRowData(gridData);
        },
        error: () => {
          let gridData: any[] = [];
          let colId = this.gridParams?.column!.getColId();
          this.gridParams?.api.forEachNode(rowNode => {
            if (this.gridParams?.data.id === rowNode.data.id) {
              rowNode.data[colId!] = !rowNode.data[colId!];
            }
            gridData.push(rowNode.data);
          });
          this.canParamGrid?.gridApi.setRowData(gridData);
        }
      });
    });
  }

  public getTempCanIdMaxValue(): number {
    let combinedParamList = [
      ...this.form.value.canParameters,
      ...this.form.value.complexParameters,
      ...this.form.value.signalParameters
    ];
    const paramsWithTempCanId = combinedParamList.filter((item: Parameter) => item.canId! < 0);
    let highestTempCanId = paramsWithTempCanId.reduce((maxNegativeCanId: number, param: { canId: number }) => {
      return param.canId < 0 ? Math.min(maxNegativeCanId, param.canId) : maxNegativeCanId;
    }, 0);
    return --highestTempCanId;
  }

  protected showErrorMessage(summary: string) {
    this.messageService.add({
      key: 'parameter-toast',
      severity: 'error',
      contentStyleClass: 'toast-message-only',
      summary
    });
  }

  public checkLinkedDuties(field: string, param: any): boolean {
    let isLinkedDuties = false;
    if (field === 'userVisible' && param?.data?.userVisible) {
      const { canId } = param?.data;
      const { linkedDuties } = getSortedDuties(this.form.value.duties, canId);

      isLinkedDuties = Object.keys(linkedDuties).length > 0;
    }
    return isLinkedDuties;
  }

  public checkLinkedoperandsComplex(field: string, param: any): boolean {
    let isLinkedComplex = false;
    if (field === 'userVisible' && param?.data?.userVisible) {
      const { canId } = param?.data;
      const linkedComplex = checkIfComplexParamHasCanId(canId, this.form);

      isLinkedComplex = linkedComplex;
    }
    return isLinkedComplex;
  }
}
