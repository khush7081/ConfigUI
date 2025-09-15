import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system/kit/components/dialog';
import { PROFILES_TYPES } from '@constants/general.constants';
import { DEFAULT_GRID_SETTINGS, PER_PAGE_OPTIONS } from '@constants/grid.constants';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { InputOption } from '@interfaces/general.interface';
import { FilterModel, StatusPanel } from '@interfaces/grid.interface';
import { StatusBarEvent, StatusBarExpandButtonParams } from '@interfaces/status-bar.interface';
import {
  GetContextMenuItemsParams,
  GridApi,
  GridOptions,
  GridReadyEvent,
  ICellRendererParams,
  IDetailCellRendererParams,
  RowDataUpdatedEvent,
  RowNode,
  SetFilterValuesFuncParams,
  ValueFormatterParams,
  ValueGetterParams
} from 'ag-grid-community';
import { GetDetailRowDataParams } from 'ag-grid-community/dist/lib/interfaces/masterDetail';
import { forkJoin, Subscription } from 'rxjs';
import { debounceTime, mergeMap, take } from 'rxjs/operators';
import { AgGridTemplateComponent } from '../../shared/ui/ag-grid/ag-grid-template.component';
import { ActivateCellRendererComponent } from '../../shared/ui/ag-grid/components/cell-renderer/activate-cell-renderer/activate-cell-renderer.component';
import { DateCellRendererComponent } from '../../shared/ui/ag-grid/components/cell-renderer/date-cell-renderer/date-cell-renderer.component';
import { EmailCellRendererComponent } from '../../shared/ui/ag-grid/components/cell-renderer/email-cell-renderer/email-cell-renderer.component';
import { IconActionsCellRendererComponent } from '../../shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { ExpandButtonStatusBarComponent } from '../../shared/ui/ag-grid/components/status-bar/expand-button-status-bar/expand-button-status-bar.component';
import { booleanValueFormatter, displayFieldValue, getMessageDisplayTime } from '../../utils/utils';
import { ProfileStatusCellRendererComponent } from './components';
import {
  Configuration,
  Artifact,
  ProfileVersions,
  Revision,
  RevisionResponse,
  ProfileSelection,
  SoftwareTypeResponse
} from './services/profiles.model';
import { ProfilesService } from './services/profiles.service';
import { RevisionExportService } from './services/revision-export.service';
import { EditProfileModalComponent } from './single-profile/components/edit-profile-modal/edit-profile-modal.component';
import { ViewProfileModalComponent } from './single-profile/components/view-profile-modal/view-profile-modal.component';
import { CnhMenuComponent } from '@cnh/design-system/kit/components/menu';
import {
  DEVICE_TYPES,
  DEVICE_TYPE_DETAILS,
  REVISION_STATUS,
  PENDING_REVISION_STATUS,
  DEVICE_PROFILE_MAP,
  DEVICE_ARTIFACTS_LIST,
  FILTER_VALUES
} from '@constants/profiles.constants';
import { TextWrapCellRendererComponent } from '../../shared/ui/ag-grid/components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';
import { PERMISSIONS } from '@constants/permissions';
import { PermissionsService } from '../../shared/services/permission/permission.service';
import { setColumnWidth } from './profiles-utils/profiles-utils';
import { RouterLeaveConfirmDialogComponent } from 'src/app/shared/ui/dialogs/router-leave-confirm-dialog/router-leave-confirm-dialog.component';
import { ProfileHistoryModalComponent } from './single-profile/components/profile-history-modal/profile-history-modal.component';
import { ImportConfigurationProfileModalComponent } from './single-profile/components/import/import-configuration-profile/import-configuration-profile-modal.component';
import { ApiFilterModel } from '@interfaces/filters.interface';
import { CopyDialogComponent } from 'src/app/shared/ui/dialogs/copy-dialog/copy-dialog.component';
import { ImportParamConfigComponent } from './single-profile/importprofile/import-paramconfig.component';

@Component({
  selector: 'cpm-profiles-page',
  templateUrl: './profiles.page.html',
  styleUrls: ['./profiles.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [RevisionExportService]
})
export class ProfilesPage implements OnInit, OnDestroy {
  constructor(
    public router: Router,
    private route: ActivatedRoute,
    public profilesService: ProfilesService,
    public revisionExportService: RevisionExportService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef,
    public dialog: CnhDialog,
    public permissionsService: PermissionsService
  ) {}

  @ViewChild('ProfilesGrid') profileGrid!: AgGridTemplateComponent;
  @ViewChild('revisionsExportMenuRef') revisionsExportMenuRef!: TemplateRef<CnhMenuComponent>;
  @ViewChild('revisionExportMenuRef') revisionExportMenuRef!: TemplateRef<CnhMenuComponent>;
  @ViewChild('confirmEditConfigDialogRef') confirmEditConfigDialogRef!: TemplateRef<CnhDialog>;
  @ViewChild('uploadHistoryDialogRef') uploadHistoryDialogRef!: TemplateRef<CnhDialog>;
  public detailsGridApi?: GridApi;
  public routeState: { configId: string; isVisibleOnTop: boolean } | undefined;
  public searchValue: UntypedFormControl = new UntypedFormControl('');
  public selectedFilterField: string = 'name';
  public filterFields = FILTER_VALUES;
  public selectedFilter: string = 'name';
  public isArtifacts: boolean = true;
  public externalFilters!: FilterModel;
  public currentConfig?: Configuration;
  public currentRevision?: Revision;
  public currentRevisionMenuItems?: InputOption[];
  public currentProfileType?: string;
  public editProfileMenuTriggered: boolean = false;
  public reviewedProfile!: Configuration | null;
  public profiles: Configuration[] = [];
  private searchSubscription: Subscription | undefined;
  private profileVersions: ProfileVersions = {};
  public advancedFiltersModel: ApiFilterModel[] = [];
  public permissions = PERMISSIONS;
  public isLoading = false;
  public softwareTypeFilterItems: SoftwareTypeResponse[] = [];
  public uploadHistory: any[] = [];
  public importMenuItems: MenuItem[] = [
    {
      label: 'Configuration',
      command: () => this.importData()
    },
    {
      label: 'Parameters for Configuration',
      command: () => this.importParameters()
    },
    {
      label: 'Parameters Import History',
      command: () => this.paramImportHistory(false)
    }
  ];

  get isReadOnly(): boolean {
    return !this.hasPermissions([PERMISSIONS.CONFIGURATIONS_CREATE]);
  }

  get isExportMenuVisible(): boolean {
    return ![DEVICE_TYPES.PCMX, DEVICE_TYPES.PCMR].includes(this.currentConfig?.deviceType!);
  }

  public paramImportHistoryGridConfig: GridOptions = {
    pagination: true,
    paginationPageSize: PER_PAGE_OPTIONS[2],
    rowModelType: 'clientSide',

    columnDefs: [
      {
        headerName: 'Status',
        field: 'status',
        sortable: true,
        resizable: true,
        minWidth: 100,
        filter: 'agSetColumnFilter',
        headerClass: 'ag-center-aligned-header',
        cellClass: 'ag-center-aligned-cell',
        cellStyle: (params: any) => {
          let color: string = '';
          if (params.value === 'Success') {
            color = 'green';
          } else if (params.value === 'Failed') {
            color = 'red';
          } else if (params.value === 'Processing') {
            color = 'orange';
          }
          return { color };
        }
      },
      {
        headerName: 'Transaction Id',
        field: 'transactionId',
        sortable: true,
        resizable: true,
        minWidth: 180
      },
      {
        headerName: 'Configuration Name',
        field: 'configurationName',
        sortable: true,
        resizable: true,
        minWidth: 180
      },
      {
        headerName: 'Device Type',
        field: 'deviceType',
        sortable: true,
        resizable: true,
        filter: 'agSetColumnFilter',
        minWidth: 120
      },
      {
        headerName: 'Version',
        field: 'version',
        sortable: true,
        resizable: true,
        filter: 'agSetColumnFilter',
        minWidth: 120
      },
      {
        headerName: 'Error',
        field: 'error',
        sortable: true,
        resizable: true,
        minWidth: 300
      },
      {
        headerName: 'Created At',
        field: 'createdAt',
        sortable: true,
        resizable: true,
        minWidth: 120,
        cellClass: 'ag-cell-date',
        cellRenderer: DateCellRendererComponent,
        filter: false
      },
      {
        headerName: 'Updated At',
        field: 'updatedAt',
        sortable: true,
        resizable: true,
        minWidth: 120,
        cellClass: 'ag-cell-date',
        filter: false,
        cellRenderer: DateCellRendererComponent
      }
    ]
  };

  readonly gridConfig: GridOptions = {
    getRowId: params => params.data.id,
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef,
      cellStyle: { lineHeight: '52px' },
      suppressSizeToFit: true
    },
    masterDetail: true,
    detailRowAutoHeight: true,
    headerHeight: 48,
    rowHeight: 56,
    rowModelType: 'serverSide',

    onGridReady: (event: GridReadyEvent) => {
      this.permissionsService.onPermissionFetched.subscribe(() => {});

      event.api.sizeColumnsToFit();

      if (this.routeState && this.routeState?.configId) {
        this.expandConfig(this.routeState.configId);
      }
    },

    columnDefs: [
      {
        headerName: 'Configuration Name',
        field: 'name',
        width: 300,
        cellClass: 'ag-cell-wrapper-expandable',
        cellRenderer: 'agGroupCellRenderer',
        pinned: 'left',
        suppressMovable: true,
        onCellClicked: params => params.node.setExpanded(!params.node.expanded)
      },
      {
        headerName: 'Software Type',
        headerClass: 'ag-header-text-wrap',
        field: 'deviceType',
        width: 110,
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getDeviceTypeFilterValues(params);
          },
          cellRenderer: (params: { value: string }) => {
            return params.value === '(Select All)'
              ? params.value
              : this.softwareTypeFilterItems.find(item => item.name === params.value && item.active)?.description;
          }
        },
        valueFormatter: (params: ValueFormatterParams) =>
          DEVICE_TYPE_DETAILS.find(x => x.value === params.value)?.label!
      },
      {
        headerName: 'Active Version',
        headerClass: 'ag-header-text-wrap',
        field: 'version',
        width: 110,
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: ['equals', 'blank']
        }
      },
      {
        headerName: 'Universal',
        field: 'isUniversal',
        headerClass: 'ag-center-aligned-header',
        cellClass: 'ag-center-aligned-cell',
        filter: 'agSetColumnFilter',
        filterParams: {
          values: [true, false],
          valueFormatter: booleanValueFormatter
        },
        hide: true,
        minWidth: 100,
        width: 100
      },
      {
        headerName: 'Activation Date',
        headerClass: 'ag-header-text-wrap',
        field: 'updatedAt',
        width: 132,
        cellRenderer: DateCellRendererComponent,
        filter: 'agDateColumnFilter',
        filterParams: {
          filterOptions: ['inRange']
        }
      },
      {
        headerName: 'Activated By',
        field: 'updatedBy',
        minWidth: 160,
        flex: 1,
        cellRenderer: EmailCellRendererComponent
      },
      {
        headerName: 'Description',
        field: 'description',
        minWidth: 260,
        flex: 1,
        cellRenderer: TextWrapCellRendererComponent
      },
      {
        headerName: 'vins',
        field: 'vins',
        minWidth: 0,
        flex: 1,
        hide: true,
        suppressColumnsToolPanel: true,
        cellRenderer: TextWrapCellRendererComponent
      },
      {
        headerName: 'techTypes',
        field: 'techTypes',
        minWidth: 0,
        flex: 1,
        hide: true,
        suppressColumnsToolPanel: true,
        cellRenderer: TextWrapCellRendererComponent
      },
      {
        headerName: 'Fault Catalog',
        field: 'faultCatalog',
        minWidth: 160,
        flex: 1,
        filter: 'agSetColumnFilter',
        headerClass: 'ag-header-text-wrap',
        cellRenderer: TextWrapCellRendererComponent,
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getFaultsFilterValues(params);
          }
        }
      },
      {
        headerName: 'Actions',
        colId: 'actions',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        pinned: 'right',
        suppressColumnsToolPanel: true,
        suppressMenu: true,
        suppressFiltersToolPanel: true,
        suppressMovable: true,
        resizable: false,
        sortable: false,
        minWidth: 245,
        maxWidth: 245,
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: (row: ICellRendererParams) => ({
          actions: [
            {
              iconName: 'trash-2',
              isHidden: () => !this.hasPermissions([PERMISSIONS.CONFIGURATIONS_UPDATE]),
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                if (!!row.data.version) {
                  this.profilesService.getConfigurationById(params?.data.id).subscribe(configurations => {
                    let hasPendingArtifact = configurations.revisions?.some(revision =>
                      revision.artifacts.some(
                        artifact =>
                          artifact.status === REVISION_STATUS.pending || artifact.status === REVISION_STATUS.active
                      )
                    );

                    if (hasPendingArtifact) {
                      this.showErrorMessage('Configuration has pending/active artifacts.');
                    } else {
                      this.deleteConfiguration(row);
                    }
                  });
                } else {
                  this.deleteConfiguration(row);
                }
              },
              disabled: Object.keys(row.data?.lastArtifactActivatedBy).length > 0,
              tooltip: {
                text: Object.keys(row.data?.lastArtifactActivatedBy).length > 0 ? '' : 'Delete configuration data',
                positionLeft: -60
              }
            },
            {
              iconName: 'download',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.currentConfig = params?.data;
                this.revisionExportService.getAllRevisionsbyId(params?.data.id).subscribe(revisions => {
                  this.isArtifacts = revisions.items.some(item => item.artifacts && item.artifacts.length > 0);
                  if (!this.isArtifacts || revisions.items.length === 0) {
                    this.showErrorMessage('Revision not available to download');
                    return;
                  }
                  revisions.items.forEach(item => {
                    this.getExportOptions(params?.data.deviceType, item);
                  });
                });
              },
              tooltip: {
                text: 'Export configuration version'
              },
              menuRef: this.revisionsExportMenuRef
            },
            {
              iconName: 'upload',
              tooltip: {
                text: 'Import configuration version',
                positionLeft: -50
              },
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.importData(params?.data, true);
              },
              disabled: row?.data?.deviceType === DEVICE_TYPES.PCMX ? true : false
            },
            {
              iconName: 'eye',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.profilesService.getConfigurationById(params?.data.id).subscribe(configurations => {
                  this.reviewedProfile = params?.data;
                  this.reviewedProfile!.assignmentEntitiesCount = configurations.assignmentEntitiesCount;
                  this.reviewedProfile!.minSoftwareVersion = configurations.minSoftwareVersion;
                  const dialogRef = this.dialog.open(ViewProfileModalComponent, {
                    width: CnhDialogSize.L,
                    height: '100%',
                    data: {
                      profile: this.reviewedProfile
                    }
                  });
                  dialogRef.closed.subscribe(() => {
                    this.closeViewModal();
                  });
                });
              },
              tooltip: {
                text: 'View configuration details',
                positionLeft: -50
              }
            },
            {
              iconName: 'history',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                const dialogRef = this.dialog.open(ProfileHistoryModalComponent, {
                  width: CnhDialogSize.L,
                  height: '100%',
                  data: {
                    profile: params?.data
                  }
                });
                dialogRef.closed.subscribe(() => {
                  this.closeViewModal();
                });
              },
              tooltip: {
                text: 'View configuration history'
              }
            },
            {
              iconName: 'edit-3',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.profilesService.getConfigurationById(params?.data.id).subscribe(configurations => {
                  configurations.revisions?.sort((a: { version: number }, b: { version: number }) => {
                    return b.version - a.version;
                  });
                  this.reviewedProfile = {
                    ...configurations,
                    isUniversal: configurations.isDefault,
                    lastArtifactActivatedBy: params?.data.lastArtifactActivatedBy || {}
                  };
                  this.reviewedProfile!.assignmentEntities = configurations.assignmentEntities;

                  let hasPendingArtifact = this.reviewedProfile.revisions?.some(revision =>
                    revision.artifacts.some(artifact => artifact.status === REVISION_STATUS.pending)
                  );
                  if (hasPendingArtifact) {
                    this.showErrorMessage('Configuration has pending artifacts.');
                  } else {
                    const dialogRef = this.dialog.open(EditProfileModalComponent, {
                      width: CnhDialogSize.L,
                      height: '100%',
                      data: {
                        configuration: this.reviewedProfile
                      }
                    });
                    dialogRef.closed.subscribe(res => {
                      this.reviewedProfile = null;
                      if (res) {
                        this.profileGrid['gridApi'].refreshServerSide({
                          purge: true
                        });
                      }
                    });
                  }
                });
              },
              isHidden: () => !this.hasPermissions([PERMISSIONS.CONFIGURATIONS_UPDATE]),
              tooltip: {
                text: 'Edit configuration data',
                positionLeft: -60
              }
            },
            {
              iconName: 'copy',
              disabled: row?.data?.revisions?.length === 0,
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                const showError = (message: string) => this.showErrorMessageOnDuplicate(message);

                this.profilesService.getConfigurationById(params?.data.id).subscribe(configurations => {
                  if (!configurations.revisions?.length) {
                    showError('Revisions Not Found');
                    return;
                  }

                  const version = configurations.revisions[configurations.revisions.length - 1]?.version;

                  if (!version) {
                    showError('Version not found');
                    return;
                  }

                  const dialogRef = this.dialog.open(CopyDialogComponent, {
                    width: CnhDialogSize.S,
                    data: {
                      header: `Duplicate ${params?.data.name} Configuration`,
                      inputLabel: 'Duplicate Configuration Name',
                      placeholder: 'New Configuration Name (Configuration Name must be Unique)',
                      buttonLabel: 'Duplicate',
                      description:
                        'Duplicating a configuration will create all parameters, metrics and duty conditions. Assignment entities won’t be duplicated.',
                      configurations: configurations
                    }
                  });

                  dialogRef.closed.subscribe(name => {
                    if (!name) return;

                    this.profileGrid.gridApi?.refreshServerSide();
                  });
                });
              },
              isHidden: () => !this.hasPermissions([PERMISSIONS.CONFIGURATIONS_CREATE]),
              tooltip: {
                text: 'Create a duplicate configuration with the same parameters, metrics, and duty statuses.',
                positionLeft: -60
              }
            }
          ]
        })
      }
    ],

    detailCellRendererParams: (masterGridParams: IDetailCellRendererParams) => ({
      detailGridOptions: {
        ...DEFAULT_GRID_SETTINGS,
        suppressContextMenu: false,
        headerHeight: 32,
        pagination: false,
        rowModelType: 'clientSide',
        popupParent: document.body,
        rowHeight: 56,
        defaultColDef: {
          resizable: true,
          suppressMenu: true,
          cellStyle: { lineHeight: '52px' },
          valueFormatter: (params: ValueFormatterParams) => displayFieldValue(params.value)
        },
        getContextMenuItems: (params: GetContextMenuItemsParams) => {
          const result = [
            {
              name: 'Edit in New Tab',
              disabled: this.editDisabled(params as any) || !this.hasPermissions([PERMISSIONS.REVISIONS_UPDATE]),
              action: () => {
                this.editCommand(params?.node?.data, masterGridParams, true);
              }
            },
            'separator',
            {
              name: 'View in New Tab',
              action: () => {
                this.onDetailsGridActionClick(params.node as any, masterGridParams, true);
              }
            }
          ];
          return result;
        },

        onRowDataUpdated: (event: RowDataUpdatedEvent) => {
          if (!this.hasPermissions([PERMISSIONS.REVISIONS_UPDATE])) {
            setColumnWidth(event, 'details-grid-actions', 96);
          }
        },

        onGridReady: (event: GridReadyEvent) => {
          this.detailsGridApi = event.api;
        },

        columnDefs: [],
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

                    this.profileVersions[id].page += 1;

                    if (this.profileVersions[id].items.length === this.profileVersions[id].totalRecords) {
                      params.api.setRowData(this.profileVersions[id].items);
                    } else {
                      this.handleRevisions(params, id, this.profileVersions[id].successCallback, masterGridParams);
                    }
                  }
                },
                showLessButton: {
                  command: ({ params }: StatusBarEvent<StatusBarExpandButtonParams>) => {
                    const id = masterGridParams.data.id;

                    this.profileVersions[id].page = 0;
                    params.api.setRowData(this.profileVersions[id].items.slice(0, 10));
                  }
                }
              }
            }
          ]
        }
      },
      getDetailRowData: (params: GetDetailRowDataParams) => {
        const id = masterGridParams.data.id;

        this.setCleanRevisions(id);
        this.handleRevisions(params, id, params.successCallback, masterGridParams);
      }
    }),

    // Sidebar
    sideBar: {
      toolPanels: [
        {
          id: 'filters',
          labelDefault: 'Filters',
          labelKey: 'filters',
          iconKey: 'filter',
          toolPanel: 'agFiltersToolPanel'
        },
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
      ]
    }
  };

  private expandConfig(configId: string): void {
    if (!this.profileGrid?.gridApi) return;

    const node = this.profileGrid.gridApi.getRowNode(configId);
    if (this.routeState && node) {
      node.setExpanded(true);
      this.routeState = undefined;
      this.advancedFiltersModel = this.advancedFiltersModel.filter(filter => filter.field !== 'id');
      this.cd.detectChanges();
    } else {
      setTimeout(() => this.expandConfig(configId), 100);
    }
  }

  private hasPermissions(permissions: string[]): boolean {
    return this.permissionsService.hasPermissions(permissions);
  }

  private getDeviceTypeFilterValues(params: SetFilterValuesFuncParams): void {
    this.profilesService.getDeviceTypes().subscribe(data => {
      this.softwareTypeFilterItems = data;
      params.success(data.filter(item => item.active).map(item => item.name));
    });
  }

  private getFaultsFilterValues(params: SetFilterValuesFuncParams): void {
    this.profilesService.getFaultCatalogs().subscribe(data => {
      params.success(data);
    });
  }

  ngOnInit(): void {
    // this.uploadHistory = [
    //   {
    //     transactionId: 'TXN001',
    //     fieldValue: '123.45',
    //     fieldStatus: 'Success'
    //   },
    //   {
    //     transactionId: 'TXN002',
    //     fieldValue: '678.90',
    //     fieldStatus: 'Failed'
    //   }
    // ];

    if (this.route.snapshot.queryParams['isVisibleOnTop']) {
      this.routeState = {
        isVisibleOnTop: true,
        configId: this.route.snapshot.queryParams['configId']
      };

      // Optionally clear query params
      this.router.navigate([], {
        queryParams: {
          isVisibleOnTop: null,
          configId: null
        },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    }

    this.initAdvancedFilters();
    this.subscribeOnSearch();
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }

  public handleRevisions(
    params: any,
    id: string,
    setFun: (param: any) => void,
    masterGridParams: IDetailCellRendererParams
  ): void {
    this.profilesService
      .getConfigurationRevisions(id, this.profileVersions[id].page)
      .subscribe((data: RevisionResponse) => {
        if (this.profileVersions[id].items.length) {
          const { page, items } = this.profileVersions[id];

          this.profileVersions[id] = {
            page,
            items: [...items, ...data.items],
            totalRecords: data.totalRecords,
            successCallback: setFun
          };

          if (this.profileVersions[id].items.length < this.profileVersions[id].totalRecords) {
            this.profileVersions[id].page += 1;
            this.handleRevisions(params, id, setFun, masterGridParams);
          }
        } else {
          this.profileVersions[id] = {
            items: data.items,
            page: 0,
            totalRecords: data.totalRecords,
            successCallback: setFun
          };
        }

        if (this.profileVersions[id].totalRecords <= 10) {
          this.hideStatusPanel(params, id);
        }

        this.profileVersions[id].successCallback(this.profileVersions[id].items);

        this.detailsSetColumnDefs(this.profileVersions[id].items, masterGridParams);
      });
  }

  private hideStatusPanel(params: any, id: string): void {
    const statusPanel: StatusPanel = params.node?.detailGridInfo!.api!.getStatusPanel(`status-panel-${id}`)!;
    statusPanel.hide?.();
  }

  public closeViewModal() {
    this.reviewedProfile = null;
  }

  public createProfile(): void {
    this.router.navigate(['/configurations/create']);
  }

  public exportArtifact(
    config: Configuration | undefined,
    revision: Revision | undefined,
    artifact: Artifact | undefined,
    extension: 'csv' | 'json' | 'xlsx' | 'zip',
    mimeType: string,
    responseType: 'text' | 'blob' | 'json',
    isAllJson: boolean = false
  ): void {
    if (!config || !revision || (extension !== 'zip' && !artifact)) return;
    const type = extension === 'zip' ? '' : artifact!.type;
    const fileName =
      extension === 'zip'
        ? `${config.name}-version-${revision.version}`
        : `${config.name}-version-${revision.version}-type-${artifact!.type}`;
    this.profilesService.downloadArtifactFile(
      config.id,
      revision.version,
      type,
      fileName,
      extension,
      mimeType,
      responseType,
      isAllJson
    );
  }

  public onProfileMenuItemClick(type: string, isContextMenu: boolean = false): void {
    this.currentProfileType = type;

    if (this.editProfileMenuTriggered) {
      this.dialog.open(this.confirmEditConfigDialogRef, {
        width: CnhDialogSize.XS,
        data: {
          isContextMenu: isContextMenu
        }
      });
    } else {
      this.navigateToProfileDetails(isContextMenu);
    }
  }

  public navigateToProfileDetails(isContextMenu: boolean = false): void {
    const route = [
      `/configurations${this.editProfileMenuTriggered ? '/edit' : ''}`,
      this.currentConfig?.id,
      'version',
      this.currentRevision?.version,
      this.currentProfileType,
      this.checkCompletedProfileStatus(this.currentRevision!),
      this.hasPendingArtifactInProfile()
    ];
    if (isContextMenu) {
      const url = this.router.serializeUrl(this.router.createUrlTree(route));
      window.open(url, '_blank');
    } else {
      this.router.navigate(route);
    }
  }

  public isRevisionMarkedAsDraft(artifacts: Artifact[]): boolean {
    return artifacts.every(artifact => artifact.status === 'Draft' || artifact.status === 'Incomplete');
  }

  private setCleanRevisions(id: string): void {
    this.profileVersions[id] = {
      items: [],
      page: 0,
      totalRecords: 0,
      successCallback: () => {}
    };
  }

  private listOfAllProfileTypesForConfig(revisions: Revision[], deviceType: string): string[] {
    const profilesTypes = new Set<string>();
    revisions.forEach(revision => {
      revision.artifacts.forEach(artifact => {
        if (DEVICE_ARTIFACTS_LIST[deviceType].includes(artifact.type) && !artifact.isEmpty) {
          profilesTypes.add(artifact.type);
        }
      });
    });
    return Array.from(profilesTypes).sort();
  }

  private isAvailableForActivation(artifacts: Artifact[]): boolean {
    return artifacts.some(
      artifact => artifact.status && (artifact.status === 'Draft' || artifact.status === 'Incomplete')
    );
  }

  private detailsSetColumnDefs(revisions: Revision[], masterGridParams: IDetailCellRendererParams): void {
    let editFlag = true;
    this.detailsGridApi?.setColumnDefs([
      {
        headerName: 'VERSION',
        field: 'version',
        valueFormatter: (params: ValueFormatterParams) =>
          this.isRevisionMarkedAsDraft(params.data.artifacts) ? 'Draft' : `V${params.value}`,
        minWidth: 112,
        maxWidth: 112
      },
      {
        headerName: 'COMMENT',
        field: 'comment',
        width: 240,
        cellRenderer: TextWrapCellRendererComponent
      },
      ...this.listOfAllProfileTypesForConfig(revisions, masterGridParams.data.deviceType).map(profile => ({
        headerName: [DEVICE_TYPES.PCMX, DEVICE_TYPES.PCMR].includes(masterGridParams.data.deviceType)
          ? masterGridParams.data.deviceType === DEVICE_TYPES.PCMR && profile === PROFILES_TYPES.metrics
            ? PROFILES_TYPES.telemetry
            : profile
          : profile + ' PROFILE',
        valueGetter: (params: ValueGetterParams) => {
          params.data.deviceType = masterGridParams.data.deviceType;
          return params.data?.artifacts.find((item: Artifact) => item.type === profile && !item.isEmpty) || '';
        },
        minWidth: 120,
        maxWidth: 120,
        cellRenderer: ProfileStatusCellRendererComponent
      })),
      {
        headerName: 'LAST UPDATED',
        field: 'updatedAt',
        minWidth: 120,
        maxWidth: 120,
        cellRenderer: DateCellRendererComponent
      },
      {
        headerName: 'LAST UPDATED BY',
        field: 'updatedBy',
        width: 240,
        maxWidth: 500,
        cellRenderer: EmailCellRendererComponent
      },
      {
        headerName: '',
        field: '',
        headerClass: params => {
          const rowData: Revision[] = [];

          params.api.forEachNode(node => rowData.push(node.data));

          return rowData.some(data => this.isAvailableForActivation(data.artifacts))
            ? ''
            : 'ag-suppress-column-separator';
        },
        maxWidth: 125,
        minWidth: 125,
        hide: !this.hasPermissions([PERMISSIONS.ASSIGNMENT_CREATE]),
        cellRenderer: ActivateCellRendererComponent,
        cellRendererParams: (param: ICellRendererParams) => ({
          options: {
            visible: this.isAvailableForActivation(param.data?.artifacts),
            label: 'Activate',
            disabled: () => this.getActivateButtonStatusAndMessage(param, masterGridParams).status
          },
          tooltip: {
            text: this.getActivateButtonStatusAndMessage(param, masterGridParams).message
          },
          actions: {
            command: (selectedItem: string, { params }: CellRendererEvent<IconActionsCellRendererParams>) => {
              this.profilesService
                .activateArtifacts({
                  configurationId: masterGridParams.data.id,
                  version: params?.data.version,
                  artifactTypes: this.getActivateArtifacts(param)
                })
                .pipe(
                  mergeMap(() =>
                    forkJoin([
                      this.profilesService.getConfigurations({
                        filterModel: {
                          id: {
                            filterType: 'text',
                            type: 'equals',
                            filter: masterGridParams.data.id
                          }
                        },
                        sortModel: [],
                        limit: 1,
                        startRow: 0
                      }),
                      this.profilesService.getConfigurationRevisions(
                        masterGridParams.data.id,
                        0,
                        this.profileVersions[masterGridParams.data.id].items.length
                      )
                    ])
                  )
                )
                .subscribe(([currentConfiguration, currentRevisions]) => {
                  const currentRow = masterGridParams.api.getRowNode(masterGridParams.data.id);

                  currentRow?.setData(currentConfiguration.configurations[0]);
                  params?.api.setRowData(currentRevisions.items);

                  const message = `${selectedItem === 'ALL' ? 'Profiles' : selectedItem + ' Profile'}
                      for ${masterGridParams.data.name} Configuration ${
                    selectedItem === 'ALL' ? 'have' : 'has'
                  } been activated and pending assignment!`;

                  this.messageService.add({
                    key: 'update-profile-msg',
                    severity: 'success',
                    summary: message,
                    life: getMessageDisplayTime(message)
                  });
                });
            }
          }
        })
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
        minWidth: 150,
        maxWidth: 150,
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: (rowParams: ICellRendererParams) => ({
          actions: [
            {
              iconName: 'trash-2',
              disabled: !this.checkIncompletedProfileStatus(rowParams.data?.artifacts),
              isHidden: () => !this.hasPermissions([PERMISSIONS.REVISIONS_CREATE]),
              command: () => {
                const dialogRef = this.dialog.open(RouterLeaveConfirmDialogComponent, {
                  width: CnhDialogSize.S,
                  data: {
                    header: 'Delete Revision Version',
                    message: `Are you sure you want to delete the revision <span class="text-body2-bold">V${rowParams.data.version}</span>
                    of the configuration <span class="text-body2-bold">${masterGridParams.data.name}</span>?`,
                    acceptLabel: 'Yes, Delete'
                  }
                });

                dialogRef.closed.subscribe(data => {
                  if (data) {
                    this.profilesService
                      .deleteProfileVersion(masterGridParams.data.id, rowParams.data.version)
                      .pipe(take(1))
                      .subscribe(() => {
                        const message = `${masterGridParams.data.name} version ${rowParams.data.version} has been deleted!`;
                        this.messageService.add({
                          key: 'update-profile-msg',
                          severity: 'success',
                          summary: message,
                          life: getMessageDisplayTime(message)
                        });
                        this.profileGrid.gridApi?.refreshServerSide();
                      });
                  }
                });
              },
              tooltip: {
                text: !this.checkIncompletedProfileStatus(rowParams.data?.artifacts) ? '' : 'Delete profile version',
                positionLeft: -60
              }
            },
            {
              iconName: 'download',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.currentConfig = masterGridParams?.data;
                this.currentRevision = this.getExportOptions(masterGridParams?.data.deviceType, params?.data);
              },
              tooltip: {
                text: 'Export version'
              },
              disabled: rowParams.data.artifacts.length === 0,
              menuRef: this.revisionExportMenuRef
            },
            {
              iconName: 'eye',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.editProfileMenuTriggered = false;
                this.onDetailsGridActionClick(params!, masterGridParams);
              },
              tooltip: {
                text: 'View version details'
              },
              disabled: rowParams.data.artifacts.length === 0
            },
            {
              iconName: 'edit-3',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.editCommand(params?.data, masterGridParams);
              },
              disabled: this.editDisabled(rowParams),
              isHidden: () => !this.hasPermissions([PERMISSIONS.REVISIONS_UPDATE]),
              tooltip: {
                text:
                  rowParams.data.artifacts.length === 0 || !editFlag
                    ? 'Edit version data. \n Note: Only version with same artifact is allowed'
                    : 'Edit version data',
                positionLeft: -40
              }
            }
          ]
        })
      }
    ]);
  }

  editDisabled(rowParams: ICellRendererParams): boolean {
    const currentArtifacts = rowParams?.node?.data?.artifacts ?? [];
    const firstRowArtifacts = rowParams?.api?.getRowNode('0')?.data?.artifacts ?? [];

    if (rowParams.node?.rowIndex === 0 && currentArtifacts.length !== 0) {
      return false;
    }
    if (
      (currentArtifacts.length !== 0 && !this.areArtifactsEqual(firstRowArtifacts, currentArtifacts)) ||
      currentArtifacts.length === 0
    ) {
      return true;
    } else return false;
  }

  editCommand(params: IconActionsCellRendererParams, masterGridParams: any, isContextMenu: boolean = false): void {
    if (!PENDING_REVISION_STATUS.includes((params as any).remarks)) {
      this.editProfileMenuTriggered = true;
      this.onDetailsGridActionClick({ data: params } as any, masterGridParams, isContextMenu);
    } else {
      this.showErrorMessage('Configuration has pending artifacts in a Blocked or Validation state.');
    }
  }

  private areArtifactsEqual(latestArtifacts: Artifact[], previousArtifact: Artifact[]): boolean {
    return (
      latestArtifacts.length === previousArtifact.length &&
      latestArtifacts.every((artifact, index) => artifact.type === latestArtifacts[index].type)
    );
  }

  getActivateButtonStatusAndMessage(
    param: ICellRendererParams,
    masterDetail: IDetailCellRendererParams
  ): { status: boolean; message: string } {
    const hasIncompleteArtifacts = param.data.artifacts.some((artifact: any) => artifact.status === 'Incomplete');
    if (!masterDetail?.data || !param.data.artifacts || (masterDetail?.data.isUniversal && !hasIncompleteArtifacts)) {
      return { status: false, message: '' };
    }

    const hasPendingArtifacts = this.hasPendingArtifactInProfile();
    const incompleteArtifactNames = param.data.artifacts
      .filter((artifact: Artifact) => artifact.status === REVISION_STATUS.incomplete)
      .map((artifact: Artifact) => artifact.type)
      .join(', ');

    if (hasIncompleteArtifacts) {
      return {
        status: true,
        message: `Profile cannot be activated.${incompleteArtifactNames} is in an Incomplete state.`
      };
    } else if (hasPendingArtifacts) {
      return { status: true, message: 'Profile cannot be activated, previous version is in pending state.' };
    } else {
      return { status: false, message: '' };
    }
  }

  private getActivateArtifacts(params: ICellRendererParams): string[] {
    return params.data.artifacts.map((artifact: Artifact) => artifact.type);
  }
  private onDetailsGridActionClick(
    params: IconActionsCellRendererParams,
    masterGridParams: IDetailCellRendererParams,
    isContextMenu: boolean = false
  ): void {
    this.currentRevision = params?.data;
    this.currentConfig = masterGridParams?.data;

    if (
      masterGridParams.data.deviceType === DEVICE_TYPES.PCM ||
      masterGridParams.data.deviceType === DEVICE_TYPES.PCMF
    ) {
      const noDuty = this.currentRevision!.artifacts.every(
        artifact => !artifact.type || !artifact.type.includes(PROFILES_TYPES.duty)
      );
      if (noDuty) {
        this.onProfileMenuItemClick('can', isContextMenu);
      } else {
        this.onProfileMenuItemClick('all', isContextMenu);
      }
    } else if (
      [DEVICE_TYPES.CM1X, DEVICE_TYPES.PCMX, DEVICE_TYPES.PCMR].includes(masterGridParams.data.deviceType) ||
      this.editProfileMenuTriggered
    ) {
      this.onProfileMenuItemClick('all', isContextMenu);
    }
  }

  private initAdvancedFilters(): void {
    this.advancedFiltersModel = [{ field: 'isHidden', operator: '=', values: ['false'] }];
    if (this.routeState?.configId) {
      this.advancedFiltersModel.push({ field: 'id', operator: '=', values: [this.routeState.configId] });
    }
  }

  public onChangeSearchType(event: any): void {
    this.selectedFilterField = event.value;
    const selectedOption = this.filterFields.find(option => option.value === event.value);
    this.selectedFilter = selectedOption ? selectedOption.label : '';
    this.searchValue.setValue('');
  }

  private subscribeOnSearch(): void {
    this.searchSubscription = this.searchValue.valueChanges.pipe(debounceTime(300)).subscribe(filter => {
      this.externalFilters = {
        [this.selectedFilterField]: {
          filterType: 'text',
          type: 'contains',
          filter
        }
      };
      this.cd.detectChanges();
    });
  }

  private getExportOptions(deviceType: string, revision: Revision): Revision {
    if ([DEVICE_TYPES.PCMX, DEVICE_TYPES.PCMR].includes(deviceType)) {
      const revisions = revision.artifacts.filter((artifact: Artifact) => {
        if (DEVICE_PROFILE_MAP[deviceType].some((profile: ProfileSelection) => profile.type === artifact.type)) {
          return true;
        }
        return false;
      });
      revision.artifacts = revisions;
    } else if ([DEVICE_TYPES.PCM, DEVICE_TYPES.PCMF].includes(deviceType)) {
      revision.artifacts = revision.artifacts.filter(
        (artifact: Artifact) => artifact.type !== 'GATEWAY_CLOCK' && artifact.type !== 'GATEWAY_LOSSLESS'
      );
    }
    return revision;
  }

  public importData(data?: any, flag?: boolean): void {
    const dialogRef = this.dialog.open(ImportConfigurationProfileModalComponent, {
      width: CnhDialogSize.M,
      data: {
        config: data,
        isEditMode: flag === true
      }
    });

    dialogRef.closed.subscribe(() => {
      if (
        dialogRef.componentInstance?.isFileUploaded ||
        dialogRef.componentInstance?.form.value.deviceType === DEVICE_TYPES.PCMR
      ) {
        this.profileGrid.gridApi?.refreshServerSide();
      }
    });
  }

  private checkIncompletedProfileStatus(artifacts: Artifact[]): boolean {
    return (
      artifacts.every(item => item.status === REVISION_STATUS.draft || item.status === REVISION_STATUS.incomplete) ||
      artifacts.length === 0
    );
  }

  private hasPendingArtifactInProfile(): boolean {
    let hasPendingArtifacts = false;
    this.detailsGridApi?.forEachNode((node: RowNode) =>
      node.data.artifacts.forEach((artifact: Artifact) => {
        if (artifact.status === REVISION_STATUS.pending) {
          hasPendingArtifacts = true;
        }
      })
    );
    return hasPendingArtifacts;
  }

  public checkCompletedProfileStatus(currentRevision: Revision): boolean {
    return currentRevision?.artifacts?.some((artifact: Artifact) =>
      [REVISION_STATUS.active, REVISION_STATUS.inactive, REVISION_STATUS.pending].includes(artifact.status)
    );
  }

  private showErrorMessage(summary: string): void {
    this.messageService.add({
      key: 'update-profile-msg',
      severity: 'error',
      summary: summary,
      life: getMessageDisplayTime(summary)
    });
  }

  private showErrorMessageOnDuplicate(summary: string): void {
    this.messageService.add({
      key: 'update-profile-msg',
      severity: 'error',
      summary: summary,
      life: getMessageDisplayTime(summary)
    });
  }

  private deleteConfiguration(row: ICellRendererParams): void {
    const dialogRef = this.dialog.open(RouterLeaveConfirmDialogComponent, {
      width: CnhDialogSize.S,
      data: {
        header: 'Are you sure you want to delete this configuration?',
        message: `<b>The ${row.data.name} configuration and any profiles will be deleted.</b><br/><br/>Are you sure you want to proceed?`,
        acceptLabel: 'Yes, Delete'
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        this.profilesService
          .deleteConfiguration(row.data.id)
          .pipe(take(1))
          .subscribe(() => {
            const message = `Configuration ${row.data.name} has been deleted!`;
            this.messageService.add({
              key: 'update-profile-msg',
              severity: 'success',
              summary: message,
              life: getMessageDisplayTime(message)
            });
            this.advancedFiltersModel = this.advancedFiltersModel.filter(
              (f: any) => !(f.field === 'id' && f.values?.[0] === row.data.id)
            );
            this.profileGrid.gridApi?.refreshServerSide();
          });
      }
    });
  }

  public importParameters(): void {
    this.dialog.open(ImportParamConfigComponent, {
      width: CnhDialogSize.L,
      height: 'auto'
    });
  }

  public paramImportHistory(refresh: boolean): void {
    this.isLoading = true;
    this.cd.detectChanges();
    this.profilesService.getBulkCreateLog().subscribe(data => {
      this.isLoading = false;
      this.cd.detectChanges();
      this.uploadHistory = data;
      if (!refresh) {
        this.dialog.open(this.uploadHistoryDialogRef, {
          width: CnhDialogSize.L
        });
      }
    });
  }
}
