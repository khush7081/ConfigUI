import { MessageService } from '@cnh/design-system/api';
import { Parameter } from '../../../services/parameters.models';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FilterModel } from '@interfaces/grid.interface';
import { GridOptions } from 'ag-grid-community';
import { SetFilterValuesFuncParams } from 'ag-grid-community/dist/lib/interfaces/iSetFilter';
import { IconActionsCellRendererComponent } from '../../../../../shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';
import { ParametersService } from '../../../services/parameters.service';
import { SharedDataService } from '../../../../../shared/services/shared-data/shared-data.service';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { ConfirmationDialogComponent } from '../../../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { CopyDialogComponent } from '../../../../../shared/ui/dialogs/copy-dialog/copy-dialog.component';
import { IMPORT_PARAMETERS_COMPLETED_KEY } from '@constants/parameters.constants';
import { AgGridTemplateComponent } from '../../../../../shared/ui/ag-grid/ag-grid-template.component';
import { booleanValueFormatter, getMessageDisplayTime } from '../../../../../utils/utils';
import { PermissionsService } from '../../../../../shared/services/permission/permission.service';
import { PERMISSIONS } from '@constants/permissions';
import { NUMERIC_COLUMN_FILTER_OPTIONS } from '@constants/filters.constants';

@Component({
  selector: 'cpm-can-parameters',
  templateUrl: './can-parameters.component.html',
  styleUrls: ['./can-parameters.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CanParametersComponent implements OnInit, OnDestroy {
  constructor(
    private router: Router,
    public parametersService: ParametersService,
    private sharedDataService: SharedDataService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService,
    private cnhDialog: CnhDialog,
    private permissionsService: PermissionsService
  ) {}

  public gridParams!: IconActionsCellRendererParams;
  public externalFilters!: FilterModel;
  public gridConfig: GridOptions = {
    /*defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef,
      cellStyle: { lineHeight: '40px' }
        },*/
    columnDefs: [
      {
        headerName: 'CAN Parameter Name',
        field: 'name',
        pinned: 'left',
        suppressColumnsToolPanel: true,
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
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getTemplateFilterValues(params, params.column.getColId());
          }
        },
        minWidth: 120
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
        minWidth: 120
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
        minWidth: 100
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
        minWidth: 120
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
        minWidth: 110
      },
      {
        headerName: 'ComplexIO Param',
        field: 'complexIo',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getTemplateFilterValues(params, params.column.getColId());
          },
          valueFormatter: booleanValueFormatter
        },
        hide: true,
        minWidth: 120
      },
      {
        headerName: 'Used in Template',
        field: 'usedInTemplate',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getTemplateFilterValues(params, params.column.getColId());
          },
          valueFormatter: booleanValueFormatter
        },
        hide: true,
        minWidth: 120
      },
      {
        headerName: 'Intel',
        field: 'intel',
        headerClass: 'ag-center-aligned-header',
        cellClass: 'ag-center-aligned-cell',
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getTemplateFilterValues(params, params.column.getColId());
          },
          valueFormatter: booleanValueFormatter
        },
        hide: true,
        minWidth: 100,
        width: 100
      },
      {
        headerName: 'Is Signed',
        field: 'signed',
        headerClass: 'ag-center-aligned-header',
        cellClass: 'ag-center-aligned-cell',
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getTemplateFilterValues(params, params.column.getColId());
          },
          valueFormatter: booleanValueFormatter
        },
        hide: true,
        minWidth: 100,
        width: 100
      },
      {
        headerName: 'Minimum',
        field: 'min',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        hide: true,
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 110,
        width: 110
      },
      {
        headerName: 'Maximum',
        field: 'max',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        hide: true,
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 110,
        width: 110
      },
      {
        headerName: 'Raw Unit Code',
        field: 'unitCode',
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getTemplateFilterValues(params, params.column.getColId());
          }
        },
        hide: true,
        minWidth: 140,
        width: 140
      },
      {
        headerName: 'Actions',
        cellClass: 'ag-right-aligned-cell',
        headerClass: 'ag-right-aligned-header',
        colId: 'actions',
        pinned: 'right',
        suppressColumnsToolPanel: true,
        suppressFiltersToolPanel: true,
        resizable: false,
        suppressMenu: true,
        sortable: false,
        minWidth: 156,
        maxWidth: 156,
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: {
          actions: [
            {
              iconName: 'eye',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.router.navigate(['/parameters/details', params?.data.id]);
              },
              tooltip: {
                text: 'View details',
                positionLeft: -31
              }
            },
            {
              iconName: 'copy',
              tooltip: {
                text: 'Copy'
              },
              isHidden: () => !this.hasPermissions([PERMISSIONS.CAN_PARAMETERS_TEMPLATES_CREATE]),
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.gridParams = params!;

                const dialogRef = this.cnhDialog.open(CopyDialogComponent, {
                  width: CnhDialogSize.XS,
                  data: {
                    header: 'Copy CAN Parameter',
                    inputLabel: 'Parameter Name',
                    inputValue: `Copy of ${params?.data.name}`
                  }
                });

                dialogRef.closed.subscribe(parameterName => {
                  if (parameterName) {
                    this.copyParameter(parameterName as string);
                  }
                });
              }
            },
            {
              iconName: 'edit-3',
              isHidden: () => !this.hasPermissions([PERMISSIONS.CAN_PARAMETERS_TEMPLATES_UPDATE]),
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.router.navigate(['/parameters/can/list/edit', params?.data.id]);
              },
              tooltip: {
                text: 'Edit'
              }
            },
            {
              iconName: 'trash-2',
              tooltip: {
                text: 'Delete',
                positionLeft: -15
              },
              isHidden: () => !this.hasPermissions([PERMISSIONS.CAN_PARAMETERS_TEMPLATES_DELETE]),
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.deleteParameter(params!);
              }
            }
          ]
        }
      }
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
    onGridReady: event => {
      this.permissionsService.onPermissionFetched.subscribe(() => {
        if (
          !this.hasPermissions([
            PERMISSIONS.CAN_PARAMETERS_TEMPLATES_CREATE,
            PERMISSIONS.CAN_PARAMETERS_TEMPLATES_UPDATE,
            PERMISSIONS.CAN_PARAMETERS_TEMPLATES_DELETE
          ])
        ) {
          const actionColumn = event.columnApi.getColumn('actions');

          actionColumn?.setColDef(
            {
              ...actionColumn?.getColDef(),
              minWidth: 75,
              maxWidth: 75
            },
            null
          );
        }
      });
    }
  };
  @ViewChild('canParametersGridRef')
  private canParametersGridRef!: AgGridTemplateComponent;
  private unsubscribeAll: Subject<void> = new Subject();

  private getTemplateFilterValues(params: SetFilterValuesFuncParams, colId: string): void {
    this.parametersService.getTemplateFilterValues(colId).subscribe(data => {
      params.success(data);
    });
  }

  private hasPermissions(permissions: string[]): boolean {
    return this.permissionsService.hasPermissions(permissions);
  }

  ngOnInit(): void {
    this.subscribeOnSearch();
  }

  ngOnDestroy(): void {
    this.sharedDataService.setData('');
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public copyParameter(name: string): void {
    const reqBody: Parameter = { ...this.gridParams.data, name };

    this.parametersService
      .createCanParameterTemplates([reqBody])
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(() => {
        this.showMessage(`Copy of ${this.gridParams.data.name} has been created!`);
        this.refreshGrid();
      });
  }

  public refreshGrid(): void {
    this.gridParams.api.refreshServerSide({ purge: true });
  }

  public deleteParameter(params: IconActionsCellRendererParams): void {
    const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
      width: CnhDialogSize.S,
      data: {
        header: `Delete ${params?.data.name}`,
        message: `CAN Parameter will be deleted from the system. The action: <br>
        <ul>
          <li>will remove parameter from templates where it was used</li>
          <li>won't affect any already created configurations</li>
        </ul>
        Are you sure you want to delete <span class="text-body2-bold">${params?.data.name}</span>?`,
        acceptLabel: 'Yes, Delete'
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        this.callDeleteService(params);
      }
    });
  }

  public callDeleteService(params: IconActionsCellRendererParams) {
    this.parametersService
      .deleteParameterById(params?.data.id)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(() => {
        this.showMessage(`${params?.data.name} was successfully deleted`);
        params?.api.sizeColumnsToFit();
        params?.api.refreshServerSide({ purge: true });
      });
  }

  private showMessage(summary: string): void {
    this.messageService.add({
      key: 'can-list-parameters-msg',
      severity: 'success',
      life: getMessageDisplayTime(summary),
      summary
    });
  }

  private subscribeOnSearch(): void {
    this.sharedDataService.data$.pipe(takeUntil(this.unsubscribeAll), debounceTime(300)).subscribe(data => {
      if (data === IMPORT_PARAMETERS_COMPLETED_KEY) {
        this.canParametersGridRef.gridApi.refreshServerSide({ purge: true });
      } else {
        this.externalFilters = {
          name: {
            filterType: 'text',
            type: 'contains',
            filter: data
          }
        };
        this.cd.detectChanges();
      }
    });
  }
}
