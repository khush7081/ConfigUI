import { ChangeDetectorRef, Component, Injector, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import { IconActionsCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ParametersService } from '../../../../../parameters/services/parameters.service';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import {
  CONFIGURATION_SETUP_CAN_PARAMETERS,
  CONFIGURATION_SETUP_SIGNAL_PARAMETERS_PCMX,
  DEFAULT_GRID_SETTINGS,
  CONFIGURATION_SETUP_COMPLEX_PARAMETERS,
  CONFIGURATION_STATIC_TELEMETRY_PARAMETERS,
  SELECTION_MODE,
  PER_PAGE_OPTIONS
} from '@constants/grid.constants';
import { ExpandButtonStatusBarComponent } from 'src/app/shared/ui/ag-grid/components/status-bar/expand-button-status-bar/expand-button-status-bar.component';
import { clientGridBlankRowSorting, displayFieldValue } from 'src/app/utils/utils';
import { ChipCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/chip-cell-renderer/chip-cell-renderer.component';
import { CHIP_CELL_RENDERER_RULE, ChipCellRendererScreenName } from '@constants/cell-renderer.constants';
import { SharedDataService } from '../../../../../../shared/services/shared-data/shared-data.service';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ColDef,
  GridApi,
  GridOptions,
  GridReadyEvent,
  ICellRendererParams,
  IDetailCellRendererParams,
  RowNode,
  ValueFormatterParams,
  ValueGetterParams
} from 'ag-grid-community';
import { Parameter } from 'src/app/modules/parameters/services/parameters.models';
import { DomainType, PARAMETERS_TYPES, PROFILE_TELEMETRY_CREATION_TABS } from '@constants/general.constants';
import { ParametersTabs } from '@interfaces/tabs.interface';
import { MetricModalComponent } from '../../../../../../shared/ui/dialogs/metric-modal/metric-modal.component';
import { UntypedFormArray } from '@angular/forms';
import { TextWrapCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';
import { GetDetailRowDataParams } from 'ag-grid-community/dist/lib/interfaces/masterDetail';
import { StatusBarEvent, StatusBarExpandButtonParams } from '@interfaces/status-bar.interface';
import { StatusPanel } from '@interfaces/grid.interface';
import {
  DeleteMessageData,
  GridApiItem,
  Metric,
  ProfileParametersType,
  TelemetryGridApi
} from '@interfaces/general.interface';
import { ConfirmationDialogComponent } from '../../../../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { CnhToastComponent } from '@cnh/design-system/kit/components/toast';
import { TELEMETRY_TYPES, METRIC_MODAL_MODE, DEVICE_TYPES, DATA_TYPES } from '@constants/profiles.constants';
import { ReviewMetricsDialogComponent } from 'src/app/shared/ui/dialogs/review-metrics-dialog/review-metrics-dialog.component';
import {
  checkIfComplexParamHasCanId,
  getArtifactId,
  getComplexParamsWithCanId,
  getMetricsBody,
  updatedLinkedParamId
} from 'src/app/modules/profiles/profiles-utils/profiles-utils';
import { setColumnWidth } from '../../../../profiles-utils/profiles-utils';
import { FEATURE_TYPE } from '@constants/feature-toggle';
import { FeatureToggleService } from 'src/app/shared/services/feature-toggle/feature-toggle.service';
import { PermissionsService } from 'src/app/shared/services/permission/permission.service';
import { PERMISSIONS } from '@constants/permissions';
import { CanStepComponent } from '../can-step/can-step.component';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'cpm-telemetry-step',
  templateUrl: './telemetry-step.component.html',
  styleUrls: ['../can-step/can-step.component.scss', './telemetry-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TelemetryStepComponent extends CanStepComponent implements OnInit, OnDestroy {
  private canGridApi!: GridApi;
  private signalGridApi!: GridApi;
  private complexGridApi!: GridApi;
  private gpsGridApi!: GridApi;
  private gridApiList: TelemetryGridApi<GridApiItem> = {
    canGridApi: { api: this.canGridApi, tab: 0 },
    signalGridApi: { api: this.signalGridApi, tab: 1 },
    complexGridApi: { api: this.complexGridApi, tab: 2 },
    gpsGridApi: { api: this.gpsGridApi, tab: 3 }
  };
  public metricFormArray: Metric[] = [];
  public paramsMenuItems: MenuItem[] = [
    {
      label: 'From existing list',
      command: () => this.openParamsModal()
    },
    {
      label: 'From template',
      command: () => this.openTemplateDialog()
    }
  ];
  private telemetryMetrics: any = {};
  public detailsGridApi?: GridApi;
  public tabs: ParametersTabs[] = [];

  get emptyViewLabel(): string {
    return `Telemetry for ${this.currentParams.name} Parameter(s) has not configured yet`;
  }

  private parametersGridMetricColumns: ColDef[] = [
    {
      headerName: 'Metric Status',
      colId: 'metric-status',
      valueGetter: (params: ValueGetterParams) => displayFieldValue(params.node?.data.metrics?.status),
      cellRenderer: ChipCellRendererComponent,
      cellRendererParams: (params: ICellRendererParams) => ({
        rule: CHIP_CELL_RENDERER_RULE,
        screenName: ChipCellRendererScreenName.telemetry,
        label: params.node?.data.metrics?.status || 'Not Added',
        avatarUrl: params.node?.data.metrics?.totalRecords > 0 ? '../../../../../../assets/svg/check-circle.svg' : ''
      }),
      filter: 'agSetColumnFilter',
      filterParams: {
        values: ['Added', 'Not Added']
      },
      minWidth: 150,
      maxWidth: 150
    },
    {
      headerName: '# of Metrics',
      valueGetter: (params: ValueGetterParams) => displayFieldValue(params.node?.data.metrics?.totalRecords),
      type: 'numericColumn',
      headerClass: 'ag-right-aligned-header',
      cellClass: 'ag-right-aligned-cell',
      filter: 'agSetColumnFilter',
      minWidth: 120,
      maxWidth: 120
    }
  ];

  protected parametersGridActionsColumn: ColDef = {
    colId: 'actions',
    headerName: 'Actions',
    headerClass: 'ag-right-aligned-header',
    cellClass: ['ag-right-aligned-cell', 'ag-action-button-only-cell'],
    suppressMenu: true,
    suppressFiltersToolPanel: true,
    suppressColumnsToolPanel: true,
    suppressMovable: true,
    resizable: false,
    sortable: false,
    menuTabs: [],
    minWidth: 200,
    pinned: 'right',
    maxWidth: 200,
    cellRenderer: IconActionsCellRendererComponent,
    cellRendererParams: (cellParams: ICellRendererParams) => ({
      actions: [
        {
          buttonWithIcon: true,
          label: cellParams.data.metrics?.totalRecords > 0 ? 'Edit Metric' : 'Add Metric',
          disabled: false,
          iconLeft: cellParams.data.metrics?.totalRecords > 0 ? 'edit-3' : '',
          priority: cellParams.data.metrics?.totalRecords > 0 ? 'transparent' : 'secondary',
          isHidden: () => !this.hasPermissions([PERMISSIONS.CONFIGURATIONS_CREATE]) || this.readonlyMode,
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
            this.messageService.clear();
            this.gridParams = params;
            this.openMetricDialog(
              SELECTION_MODE.single,
              params!,
              cellParams.data.metrics?.totalRecords > 0 ? METRIC_MODAL_MODE.edit : METRIC_MODAL_MODE.add
            );
          }
        },
        {
          iconName: 'eye',
          isHidden: () => this.activeTabIndex > 2,
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) =>
            this.openViewParameterDialog({ params }),
          tooltip: {
            text: 'View parameter details',
            positionLeft: -31
          }
        },
        {
          iconName: 'edit-3',
          isHidden: () => this.readonlyMode || this.activeTabIndex > 2,
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
            this.messageService.clear();
            this.editParamMode = true;
            this.gridParams = params;
            this.parameter = params?.data;
            this.openEditParameterDialog();
          },
          tooltip: {
            text: 'Edit'
          }
        },
        {
          iconName: 'trash-2',
          isHidden: () => this.readonlyMode || this.activeTabIndex > 2,
          command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) =>
            this.removeTelemetryParameter({ params }),
          tooltip: {
            text: 'Remove parameter from Profile',
            positionLeft: -52
          }
        }
      ]
    })
  };

  get isRowSelected(): boolean {
    return this.getActiveGridApi()?.getSelectedRows()?.length > 0;
  }
  public canParamsGridConfig: GridOptions = {
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    getRowId: params => params.data.canId,
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef
    },
    masterDetail: true,
    detailRowAutoHeight: true,
    onGridReady: (event: GridReadyEvent) => {
      this.gridApiList.canGridApi.api = event.api;
      if (this.readonlyMode) {
        setColumnWidth(event, 'actions', 75);
      } else {
        setColumnWidth(event, 'actions', 235);
      }
    },
    rowModelType: 'clientSide',
    rowSelection: 'multiple',
    suppressRowClickSelection: true,
    columnDefs: [
      {
        headerName: 'Param Id',
        field: 'canId',
        valueFormatter: (params: ValueFormatterParams) => (params.value < 0 ? '—' : params.value),
        suppressColumnsToolPanel: true,
        pinned: 'left',
        minWidth: 120
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        valueGetter: (params: ValueGetterParams) =>
          params.node?.data.displayName ? params.node?.data.displayName : '—',
        suppressColumnsToolPanel: true,
        pinned: 'left',
        comparator: (valueA: string, valueB: string) => {
          return clientGridBlankRowSorting(valueA, valueB);
        },
        minWidth: 235,
        cellClass: 'ag-cell-wrapper-expandable',
        cellRenderer: 'agGroupCellRenderer',
        onCellClicked: params => params.node.setExpanded(!params.node.expanded)
      },
      ...CONFIGURATION_SETUP_CAN_PARAMETERS,
      {
        headerName: 'Parameter Group',
        field: 'parameterGroup',
        minWidth: 180
      },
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
      ...this.parametersGridMetricColumns,
      this.parametersGridActionsColumn
    ],
    sideBar: {
      toolPanels: [
        'filters',
        {
          id: 'columns',
          labelDefault: 'Columns',
          labelKey: 'columns',
          iconKey: 'columns',
          toolPanel: 'agColumnsToolPanel',
          toolPanelParams: {
            suppressPivotMode: true,
            suppressRowGroups: true,
            suppressValues: true
          }
        }
      ],
      defaultToolPanel: ''
    },
    detailCellRendererParams: (masterGridParams: IDetailCellRendererParams) => this.detailCellRenderer(masterGridParams)
  };

  public signalParamsGridConfig: GridOptions = {
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    getRowId: params => params.data.canId,
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef
    },
    masterDetail: true,
    detailRowAutoHeight: true,
    onGridReady: (event: GridReadyEvent) => {
      this.gridApiList.signalGridApi.api = event.api;
      if (this.readonlyMode) {
        setColumnWidth(event, 'actions', 75);
      } else {
        setColumnWidth(event, 'actions', 235);
      }
    },
    rowModelType: 'clientSide',
    rowSelection: 'multiple',
    suppressRowClickSelection: true,
    columnDefs: [
      {
        headerName: 'Param Id',
        field: 'canId',
        valueFormatter: (params: ValueFormatterParams) => (params.value < 0 ? '—' : params.value),
        suppressColumnsToolPanel: true,
        pinned: 'left',
        minWidth: 120
      },
      ...CONFIGURATION_SETUP_SIGNAL_PARAMETERS_PCMX,
      ...this.parametersGridMetricColumns,
      this.parametersGridActionsColumn
    ],
    sideBar: {
      toolPanels: [
        'filters',
        {
          id: 'columns',
          labelDefault: 'Columns',
          labelKey: 'columns',
          iconKey: 'columns',
          toolPanel: 'agColumnsToolPanel',
          toolPanelParams: {
            suppressPivotMode: true,
            suppressRowGroups: true,
            suppressValues: true
          }
        }
      ],
      defaultToolPanel: ''
    },
    detailCellRendererParams: (masterGridParams: IDetailCellRendererParams) => this.detailCellRenderer(masterGridParams)
  };

  public complexParamsGridConfig: GridOptions = {
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    getRowId: params => params.data.canId,
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef
    },
    masterDetail: true,
    detailRowAutoHeight: true,
    onGridReady: (event: GridReadyEvent) => {
      this.gridApiList.complexGridApi.api = event.api;

      if (this.readonlyMode) {
        setColumnWidth(event, 'actions', 75);
      } else {
        setColumnWidth(event, 'actions', 235);
      }
    },
    rowModelType: 'clientSide',
    rowSelection: 'multiple',
    suppressRowClickSelection: true,
    columnDefs: [
      {
        headerName: 'Param Id',
        field: 'canId',
        valueFormatter: (params: ValueFormatterParams) => (params.value < 0 ? '—' : params.value),
        suppressColumnsToolPanel: true,
        pinned: 'left',
        minWidth: 120
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        valueGetter: (params: ValueGetterParams) => displayFieldValue(params.node?.data.displayName),
        suppressColumnsToolPanel: true,
        pinned: 'left',
        cellClass: 'ag-cell-wrapper-expandable',
        cellRenderer: 'agGroupCellRenderer',
        minWidth: 250,
        onCellClicked: params => params.node.setExpanded(!params.node.expanded)
      },
      ...CONFIGURATION_SETUP_COMPLEX_PARAMETERS,
      {
        headerName: 'Operand A Name',
        field: 'operandA.name',
        valueGetter: params =>
          [...this.form.value.canParameters, ...this.form.value.signalParameters].find(
            parameter => parameter.canId === params.data.operandA.id
          )?.displayName,
        minWidth: 230
      },
      {
        headerName: 'Operand B Name',
        field: 'operandB.name',
        valueGetter: params =>
          [...this.form.value.canParameters, ...this.form.value.signalParameters].find(
            parameter => parameter.canId === params.data.operandB.id
          )?.displayName,
        minWidth: 230
      },
      {
        headerName: 'Parameter Group',
        field: 'parameterGroup',
        minWidth: 180
      },
      ...this.parametersGridMetricColumns,
      this.parametersGridActionsColumn
    ],
    sideBar: {
      toolPanels: [
        'filters',
        {
          id: 'columns',
          labelDefault: 'Columns',
          labelKey: 'columns',
          iconKey: 'columns',
          toolPanel: 'agColumnsToolPanel',
          toolPanelParams: {
            suppressPivotMode: true,
            suppressRowGroups: true,
            suppressValues: true
          }
        }
      ],
      defaultToolPanel: ''
    },
    detailCellRendererParams: (masterGridParams: IDetailCellRendererParams) => this.detailCellRenderer(masterGridParams)
  };

  public staticTelemetryParamsGridConfig: GridOptions = {
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    getRowId: params => params.data.id,
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef
    },
    sideBar: {
      toolPanels: ['filters'],
      defaultToolPanel: ''
    },
    masterDetail: true,
    detailRowAutoHeight: true,
    onGridReady: (event: GridReadyEvent) => {
      if (this.activeTabIndex === 3) {
        this.gridApiList.gpsGridApi.api = event.api;
      }

      if (this.readonlyMode) {
        event.columnApi.setColumnVisible('actions', false);
      }
    },
    rowModelType: 'clientSide',
    rowSelection: 'multiple',
    suppressRowClickSelection: true,
    columnDefs: [
      ...CONFIGURATION_STATIC_TELEMETRY_PARAMETERS,
      ...this.parametersGridMetricColumns,
      {
        ...this.parametersGridActionsColumn,
        minWidth: 116,
        maxWidth: 116,
        hide: !this.hasPermissions([PERMISSIONS.CONFIGURATIONS_CREATE])
      }
    ],
    detailCellRendererParams: (masterGridParams: IDetailCellRendererParams) => this.detailCellRenderer(masterGridParams)
  };

  constructor(
    protected messageService: MessageService,
    public parametersService: ParametersService,
    protected cd: ChangeDetectorRef,
    protected sharedDataService: SharedDataService,
    protected route: ActivatedRoute,
    protected router: Router,
    protected injector: Injector,
    protected cnhDialog: CnhDialog,
    public permissionsService: PermissionsService,
    private featureToggle: FeatureToggleService
  ) {
    super(messageService, parametersService, cd, sharedDataService, route, router, injector, cnhDialog);
  }

  get currentParams(): ProfileParametersType {
    return TELEMETRY_TYPES.find(item => this.activeTabIndex === item.id)!;
  }

  public openMetricDialog(
    selectionMode: string,
    params?: IconActionsCellRendererParams | IDetailCellRendererParams,
    mode?: string
  ): void {
    const dialogRef = this.cnhDialog.open(MetricModalComponent, {
      width: CnhDialogSize.L,
      data: {
        parameterDisplayName: params?.node.data.displayName,
        parameterType: this.currentParams!.value,
        metrics: mode === METRIC_MODAL_MODE.add ? [] : params?.node.data.metrics?.data,
        mode,
        selectionMode,
        deviceType: this.deviceType,
        parameterFamilycode: params?.node.data.familyCode
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        if (mode === METRIC_MODAL_MODE.editSingle) {
          const metricData = [...params?.node.data.metrics.data];
          metricData.splice(Number(this.gridParams?.node.id), 1, (data as UntypedFormArray).value[0]);

          this.metricFormArray = metricData;
        } else {
          this.metricFormArray = (data as UntypedFormArray).value;
        }
        let currentParamList: Parameter[] = [];
        params!.api.forEachNode(node => {
          if (node.data.canId && node.data.canId === params!.data.canId) {
            currentParamList.push({
              ...node.data,
              metrics: {
                totalRecords: this.metricFormArray.length,
                status: 'Added',
                data: this.metricFormArray
              }
            });
          } else {
            currentParamList.push(node.data);
          }
        });
        this.form.patchValue({ [this.currentParams.type]: currentParamList });
        this.cd.detectChanges();
        this.getActiveGridApi().refreshCells();
        this.getActiveGridApi().deselectAll();

        this.showSuccessMessage(
          selectionMode === SELECTION_MODE.mulitple
            ? 'Metric(s) for selected parameters added successfully.'
            : mode === METRIC_MODAL_MODE.add
            ? `${this.metricFormArray.length} Metric${this.metricFormArray.length > 1 ? 's' : ''} for ${
                params!.node.data.displayName
              } ${this.metricFormArray.length > 1 ? 'were' : 'was'} added!`
            : `Changes for ${
                mode === METRIC_MODAL_MODE.edit
                  ? 'Metrics'
                  : this.deviceType === DEVICE_TYPES.PCMX
                  ? (data as UntypedFormArray).value[0].name
                  : (data as UntypedFormArray).value[0].metricName + ' Metric'
              } of ${this.currentParams.name} ${this.currentParams.value === PARAMETERS_TYPES.gps ? '' : 'Parameter'} ${
                params!.node.data.displayName
              } have been saved!`
        );
      }
    });
  }

  public generateParameters(parameters: Parameter[]): void {
    parameters = this.getFitleredParameters(parameters);
    let highestTempCanId = this.getTempCanIdMaxValue();

    parameters = parameters.map(param => {
      // If deviceType is PCM_X and parameterType is SIGNAL add the default type value
      if (this.deviceType === DEVICE_TYPES.PCMX && param.parameterType === PARAMETERS_TYPES.signal) {
        param.type = param.valueType === 'Numeric' ? DATA_TYPES.int32 : DATA_TYPES.string;
      }
      return {
        ...param,
        isEdited: true,
        canId: highestTempCanId--,
        templateId: param.id?.toString(),
        profile: 'CP',
        domain: DomainType.ag,
        metrics: {
          totalRecords: 0,
          status: 'Not Added',
          data: []
        }
      };
    });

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

  public createParameter(): void {
    const parameter = this.getFitleredParameters([this.parameterFormData!]);
    if (parameter.length === 0) {
      return;
    }
    this.cd.detectChanges();
    this.parameterForm.validateForm();

    if (this.parameterForm.form.invalid) {
      return;
    }
    const paramData = {
      ...this.parameterFormData,
      isEdited: true,
      canId: this.getTempCanIdMaxValue(),
      domain: DomainType.ag,
      profile: 'CP',
      metrics: {
        totalRecords: 0,
        status: 'Not Added',
        data: []
      }
    };

    this.form.patchValue({
      [this.currentParams!.type]: [paramData, ...this.form.value[this.currentParams!.type]]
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

  public undo(
    parameterToastRef: CnhToastComponent,
    data: DeleteMessageData<Metric> | DeleteMessageData<Parameter> | Parameter
  ): void {
    if (!(data as DeleteMessageData<Metric>).deletedItem) {
      this.undoCopy(data as Parameter);
    } else if ((data as DeleteMessageData<Metric>).detailsRowPosition !== undefined) {
      this.undoMetricDeletion(parameterToastRef, data as DeleteMessageData<Metric>);
    } else {
      this.undoDeletion(parameterToastRef, data as DeleteMessageData<Parameter>);
    }
  }

  ngOnInit(): void {
    super.ngOnInit();

    this.tabs = PROFILE_TELEMETRY_CREATION_TABS.filter(profile =>
      this.featureToggle.toggleOff(FEATURE_TYPE.PARAMETERS, profile.value!)
    );
    this.activeTabIndex = PROFILE_TELEMETRY_CREATION_TABS.indexOf(this.tabs[0]);
    this.cd.detectChanges();
  }

  ngOnDestroy(): void {
    super.ngOnDestroy();
  }

  private setCleanMetrics(id: string): void {
    this.telemetryMetrics[id] = {
      items: [],
      page: 0,
      totalRecords: 0,
      successCallback: () => {}
    };
  }

  public reviewMetricModal(): void {
    const dialogRef = this.cnhDialog.open(ReviewMetricsDialogComponent, {
      width: CnhDialogSize.L,
      data: {
        rowData: getMetricsBody(this.form.value, this.deviceType),
        deviceType: this.deviceType
      }
    });
    dialogRef.closed.subscribe((rowData: any) => {
      if (rowData) {
        const parameters: Parameter[] = [];

        TELEMETRY_TYPES.forEach(({ type }) => parameters.push(...this.form.value[type]));

        const parameterType = parameters.find(
          parameter =>
            parameter.familyCode === (rowData.Resource ?? rowData.resource) &&
            rowData.Extra?.Category === parameter.parameterGroup
        )!.parameterType;

        this.activeTabIndex = TELEMETRY_TYPES.find(type => type.value === parameterType)!.id;
        this.cd.detectChanges();

        setTimeout(() => {
          this.getActiveGridApi().forEachNode(node => {
            if (node.data.familyCode === rowData.Resource && rowData.Extra.Category === node.data.parameterGroup) {
              this.scrollToMetric(this.getActiveGridApi(), node);
            }
          });
        });
      }
    });
  }

  private removeMetric(params: IDetailCellRendererParams): void {
    const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
      data: {
        header: `Delete Metric`,
        message: `Are you sure you want to delete <span class="text-body2-bold">${
          this.deviceType === DEVICE_TYPES.PCMX
            ? this.gridParams?.node.data.name
            : this.gridParams?.node.data.metricName
        }</span> from this Telemetry Profile?`
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        const messageData: any = {
          deletedItem: this.gridParams?.data,
          position: params.rowIndex - 1,
          type: this.currentParams!.type,
          detailsRowPosition: this.gridParams?.rowIndex
        };

        const metricData = [...params?.node.data.metrics.data];

        metricData.splice(Number(this.gridParams?.node.id), 1);

        const gridData: Parameter[] = [];

        params.api.forEachNode(node => {
          if (node.data.canId && node.data.canId === params.data.canId) {
            gridData.push({
              ...node.data,
              metrics: {
                totalRecords: metricData.length,
                status: metricData.length ? 'Added' : 'Not Added',
                data: metricData
              }
            });
          } else {
            gridData.push(node.data);
          }
        });

        this.form.patchValue({ [this.currentParams.type]: gridData });
        this.cd.detectChanges();

        const message =
          this.deviceType === DEVICE_TYPES.PCMR
            ? `${this.gridParams?.node.data.metricName} has been deleted from this Telemetry Profile!`
            : `${this.gridParams?.node.data.name} has been deleted from this Telemetry Profile!`;
        this.showSuccessMessage(message, messageData);
      }
    });
  }

  private undoMetricDeletion(toastRef: CnhToastComponent, data: DeleteMessageData<Metric>): void {
    const gridData: Parameter[] = [];
    this.getActiveGridApi().forEachNode((node, idx) => {
      if (idx === data.position) {
        const metrics = [...node.data.metrics.data];

        metrics.splice(data.detailsRowPosition!, 0, data.deletedItem);

        gridData.push({
          ...node.data,
          metrics: {
            totalRecords: metrics.length,
            status: 'Added',
            data: metrics
          }
        });
      } else {
        gridData.push(node.data);
      }
    });

    this.form.patchValue({ [data.type!]: gridData });
    this.cd.detectChanges();

    toastRef.messages = toastRef.messages.filter(
      message => message.data.detailsRowPosition !== data.detailsRowPosition
    );
    toastRef['cd'].detectChanges();
  }

  private handleMetrics(
    params: any,
    id: string,
    setFun: (param: any) => void,
    masterGridParams: IDetailCellRendererParams
  ): void {
    const data = params.data.metrics?.data || [];

    if (this.telemetryMetrics[id].items.length) {
      const { page, items } = this.telemetryMetrics[id];

      this.telemetryMetrics[id] = {
        page,
        items: [...items, ...data],
        totalRecords: data.length,
        successCallback: setFun
      };

      if (this.telemetryMetrics[id].items.length < this.telemetryMetrics[id].totalRecords) {
        this.telemetryMetrics[id].page += 1;
        this.handleMetrics(params, id, setFun, masterGridParams);
      }
    } else {
      this.telemetryMetrics[id] = {
        items: data,
        page: 0,
        totalRecords: data.length,
        successCallback: setFun
      };
    }

    if (this.telemetryMetrics[id].totalRecords <= 10) {
      this.hideStatusPanel(params, id);
    }

    this.telemetryMetrics[id].successCallback(this.telemetryMetrics[id].items);
  }

  private hideStatusPanel(params: any, id: string): void {
    const statusPanel: StatusPanel = params.node.detailGridInfo!.api!.getStatusPanel(`status-panel-${id}`)!;
    statusPanel.hide?.();
  }

  private detailCellRenderer = (masterGridParams: IDetailCellRendererParams): any => ({
    detailGridOptions: {
      ...DEFAULT_GRID_SETTINGS,
      headerHeight: 32,
      pagination: false,
      rowModelType: 'clientSide',
      defaultColDef: {
        resizable: true,
        suppressMenu: true
      },
      columnDefs: [
        {
          headerName: 'METRIC ID',
          valueGetter: (params: ValueGetterParams) => displayFieldValue(params.node?.data.name),
          minWidth: 200,
          cellRenderer: TextWrapCellRendererComponent,
          hide: this.deviceType === DEVICE_TYPES.PCMX
        },
        {
          headerName: 'METRIC NAME',
          valueGetter: (params: ValueGetterParams) =>
            displayFieldValue(
              this.deviceType === DEVICE_TYPES.PCMX ? params.node?.data.name : params.node?.data.metricName
            ),
          minWidth: 200,
          cellRenderer: TextWrapCellRendererComponent,
          cellRendererParams: (param: ICellRendererParams) => {
            return {
              tooltip: {
                text: param.data.name
              }
            };
          }
        },
        {
          headerName: 'FUNCTION',
          valueGetter: (params: ValueGetterParams) => displayFieldValue(params.node?.data.function),
          minWidth: 120,
          cellClass: 'align-middle'
        },
        {
          headerName: 'WINDOW (SEC)',
          valueGetter: (params: ValueGetterParams) => displayFieldValue(params.node?.data.window),
          minWidth: 120,
          cellClass: 'align-middle'
        },
        {
          headerName: 'PRIORITY',
          valueGetter: (params: ValueGetterParams) => displayFieldValue(params.node?.data.priority),
          minWidth: 120,
          cellClass: 'align-middle'
        },
        {
          headerName: 'ACTIONS',
          colId: 'details-grid-actions',
          headerClass: ['ag-right-aligned-header', 'ag-suppress-column-separator'],
          cellClass: 'ag-right-aligned-cell',
          pinned: 'right',
          suppressColumnsToolPanel: true,
          suppressMenu: true,
          suppressFiltersToolPanel: true,
          suppressMovable: true,
          resizable: false,
          sortable: false,
          minWidth: 116,
          maxWidth: 116,
          hide: !this.hasPermissions([PERMISSIONS.CONFIGURATIONS_CREATE]) || this.readonlyMode,
          cellRenderer: IconActionsCellRendererComponent,
          cellRendererParams: {
            actions: [
              {
                iconName: 'edit-3',
                command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                  this.messageService.clear();
                  this.gridParams = params;
                  this.openMetricDialog(SELECTION_MODE.single, masterGridParams, METRIC_MODAL_MODE.editSingle);
                },
                tooltip: {
                  text: 'Edit Metric',
                  positionLeft: -40
                }
              },
              {
                iconName: 'trash-2',
                command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                  this.gridParams = params;
                  this.removeMetric(masterGridParams);
                },
                tooltip: {
                  text: 'Delete Metric',
                  positionLeft: -40
                }
              }
            ]
          }
        }
      ],
      statusBar: {
        statusPanels: [
          {
            statusPanel: ExpandButtonStatusBarComponent,
            align: 'left',
            key: `status-panel-${masterGridParams.data.id}`,
            statusPanelParams: {
              showMoreButton: {
                command: ({ params }: StatusBarEvent<StatusBarExpandButtonParams>) => {
                  const id = masterGridParams.data.id;

                  this.telemetryMetrics[id].page += 1;

                  if (this.telemetryMetrics[id].items.length === this.telemetryMetrics[id].totalRecords) {
                    params.api.setRowData(this.telemetryMetrics[id].items);
                  } else {
                    this.handleMetrics(params, id, this.telemetryMetrics[id].successCallback, masterGridParams);
                  }
                }
              },
              showLessButton: {
                command: ({ params }: StatusBarEvent<StatusBarExpandButtonParams>) => {
                  const id = masterGridParams.data.id;

                  this.telemetryMetrics[id].page = 0;
                  params.api.setRowData(this.telemetryMetrics[id].items.slice(0, 10));
                }
              }
            }
          }
        ]
      }
    },
    onGridReady: (event: GridReadyEvent) => {
      this.detailsGridApi = event.api;
    },
    getDetailRowData: (params: GetDetailRowDataParams) => {
      const id = masterGridParams.data.id;

      this.setCleanMetrics(id);

      this.handleMetrics(params, id, params.successCallback, masterGridParams);
    }
  });

  private getActiveGridApi(): GridApi {
    const activeGridAPiKey = Object.keys(this.gridApiList).find(
      (field: string) => (this.gridApiList as { [key: string]: any })[field].tab === this.activeTabIndex
    );
    return (this.gridApiList as { [key: string]: any })[activeGridAPiKey!].api;
  }

  private scrollToMetric(gridApi: GridApi, node: RowNode) {
    const pageSize = gridApi.paginationGetPageSize();
    const pageIndex = Math.floor(node.rowIndex! / pageSize);

    gridApi.paginationGoToPage(pageIndex);
    gridApi.ensureNodeVisible(node);
    node.setExpanded(true);
  }

  private hasPermissions(permissions: string[]): boolean {
    return this.permissionsService?.hasPermissions(permissions);
  }

  protected removeTelemetryParameter({ params }: CellRendererEvent<IconActionsCellRendererParams>): void {
    const { parameterGroup, familyCode, canId } = params?.data;

    const linkedDuties = this.form.value.duties?.configs?.duty.Conditions?.some(
      (condition: { Name: string; Rule: string }) => {
        const [leftOperand] = (condition.Rule || '').split(/[><>=<=≠=]/);
        return leftOperand === `${parameterGroup}.${familyCode}`;
      }
    );
    const linkedComplex = checkIfComplexParamHasCanId(canId, this.form);
    if (linkedDuties || linkedComplex) {
      this.messageService.clear();
      const summary =
        linkedDuties && linkedComplex
          ? 'Both Duty Tree node and Complex parameter are linked to this parameter. Remove them before deleting this parameter.'
          : linkedDuties
          ? 'Duty Tree node is linked to this parameter. Remove the node before deleting this parameter.'
          : linkedComplex
          ? 'Complex parameter is linked to this parameter. Remove the complex parameter before deleting this parameter.'
          : '';
      this.showErrorMessage(summary);
      return;
    }
    this.removedParameter = params?.data;

    const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
      data: {
        header: `Remove ${this.currentParams!.name} Parameter`,
        message: `Are you sure you want to remove <span class="text-body2-bold">${
          this.currentParams!.value === PARAMETERS_TYPES.complex ? params?.data.displayName : params?.data.name
        }</span> from this Telemetry Profile?`,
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
        if (paramData?.artifactId === currentParamArtifactId) {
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

  protected updateForm(selectedRow: Parameter, data: Parameter) {
    const parameters = [...this.form.value[this.currentParams!.type]];
    const paramIndex = this.form.value[this.currentParams!.type].findIndex(
      (param: Parameter) => param.canId === selectedRow.canId
    );
    var parameterDataWithMetric = { ...data, metrics: { ...parameters[paramIndex]?.metrics } };
    parameters.splice(paramIndex, 1, parameterDataWithMetric);

    this.form.patchValue({ [this.currentParams!.type]: parameters });

    this.cd.detectChanges();
  }

  private getFitleredParameters(parameters: Parameter[], isEdit: boolean = false): Parameter[] {
    if (parameters.some(param => param.valueType === 'Text' && param.reportType !== 'last')) {
      this.showErrorMessage('Invalid Parameter : Report Type should be "LAST" for value Type "Text”.');
      parameters = parameters.filter(param => !(param.valueType === 'Text' && param.reportType !== 'last'));
    }
    const addedParameterLength = parameters.length;

    if (this.deviceType === DEVICE_TYPES.PCMR) {
      const paramFieldInvalidCount = parameters.filter(
        param => param.parameterType === 'SIGNAL' && !param.parameter
      )?.length;
      if (paramFieldInvalidCount) {
        this.showErrorMessage('The Parameter field cannot be empty for the PCM - RIOT device.');
        if (addedParameterLength === paramFieldInvalidCount) return [];

        parameters = parameters.filter(param => !(param.parameterType === 'SIGNAL' && !param.parameter));
      }
    }

    const mavgParamCount = parameters.filter(param => param.reportType === 'mavg')?.length;
    if (mavgParamCount) {
      this.showErrorMessage('Report type "Mavg" is only supported for CM1X device.');
      if (addedParameterLength === mavgParamCount) return [];

      parameters = parameters.filter(param => param.reportType !== 'mavg');
    }

    parameters =
      this.deviceType === DEVICE_TYPES.PCMX
        ? parameters.filter(
            (param, index, self) => index === self.findIndex(selfIndex => selfIndex.familyCode === param.familyCode)
          )
        : parameters.filter(
            (param, index, self) =>
              index ===
              self.findIndex(
                selfIndex =>
                  selfIndex.parameterGroup === param.parameterGroup && selfIndex.familyCode === param.familyCode
              )
          );

    const formParameters = [
      ...this.form.value.canParameters,
      ...this.form.value.signalParameters,
      ...this.form.value.complexParameters
    ] as Parameter[];
    const filteredParameters =
      this.deviceType === DEVICE_TYPES.PCMX
        ? parameters.filter(param => !formParameters.some(formParam => formParam.familyCode === param.familyCode))
        : parameters.filter(
            param =>
              !formParameters.some(
                formParam =>
                  formParam.familyCode === param.familyCode && formParam.parameterGroup === param.parameterGroup
              )
          );

    if (isEdit) {
      var existingParameter = formParameters.filter(
        (formParam: Parameter) =>
          formParam.familyCode === parameters[0].familyCode && formParam.parameterGroup === parameters[0].parameterGroup
      );
      if (this.deviceType === DEVICE_TYPES.PCMX) {
        var existingParameterPCMX = formParameters.filter(
          (formParam: Parameter) => formParam.familyCode === parameters[0].familyCode
        );
        if (existingParameterPCMX.length > 0 && existingParameterPCMX[0].canId !== parameters[0].canId) {
          this.showErrorMessage(
            addedParameterLength - filteredParameters.length + ' ' + 'parameter(s) with Family Code already exist.'
          );
          parameters = filteredParameters;
        }
      } else if (existingParameter.length > 0 && existingParameter[0].canId !== parameters[0].canId) {
        this.showErrorMessage(
          addedParameterLength -
            filteredParameters.length +
            ' ' +
            'parameter(s) with same Parameter Group and Family Code already exist.'
        );
        parameters = filteredParameters;
      }
    } else if (filteredParameters.length !== addedParameterLength) {
      const message =
        this.deviceType === DEVICE_TYPES.PCMX
          ? `${addedParameterLength - filteredParameters.length} parameter(s) with Family Code already exist.`
          : `${
              addedParameterLength - filteredParameters.length
            } parameter(s) with the same Parameter Group and Family Code already exist.`;
      this.showErrorMessage(message);
      return filteredParameters;
    }
    return parameters;
  }

  public editParameter(): void {
    this.cd.detectChanges();
    this.parameterForm.validateForm();

    if (this.parameterForm.form.invalid) {
      return;
    }

    if (!!this.parameterFormData) {
      const parameter = this.getFitleredParameters([this.parameterFormData!], true);
      if (parameter.length === 0) {
        return;
      }
      if (this.flow !== 'create' && this.parameterFormData.canId) {
        //Either newly added param(articact id updated while generate bulk) or already edited once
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
      this.updateForm(this.gridParams?.data, this.parameterFormData!);

      getComplexParamsWithCanId(this.form, this.parameterFormData.canId!, this.parameterFormData.oldCanId!).forEach(
        param => {
          param.isEdited = true;
          param.canId = this.parameterFormData?.canId! < 0 ? this.getTempCanIdMaxValue() : param.canId;
        }
      );
      this.showSuccessMessage(
        `Changes for ${this.currentParams!.name} Parameter ${
          this.currentParams!.value === PARAMETERS_TYPES.complex
            ? this.gridParams?.data.displayName
            : this.gridParams?.data.name
        } have been saved!`
      );

      if (this.deviceType === DEVICE_TYPES.PCMX && this.parameter?.metrics.data?.length) {
        this.metricFormArray = this.parameter?.metrics.data;
        this.metricFormArray[0].name = this.parameterFormData?.familyCode || '-';
        this.parameter!.metrics!.data = this.metricFormArray;
      }
    }
    this.cnhDialog.closeAll();
  }
}
