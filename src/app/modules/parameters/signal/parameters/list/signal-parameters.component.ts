import { MessageService } from '@cnh/design-system/api';
import { Parameter } from '../../../services/parameters.models';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FilterModel } from '@interfaces/grid.interface';
import { GridOptions } from 'ag-grid-community';
import { SetFilterValuesFuncParams } from 'ag-grid-community/dist/lib/interfaces/iSetFilter';
import { PARAMETERS_TYPES } from '@constants/general.constants';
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
import { PERMISSIONS } from '@constants/permissions';
import { PermissionsService } from '../../../../../shared/services/permission/permission.service';
import { NUMERIC_COLUMN_FILTER_OPTIONS } from '@constants/filters.constants';
import { DeleteMessageData } from '@interfaces/general.interface';

@Component({
  selector: 'cpm-signal-parameters',
  templateUrl: './signal-parameters.component.html',
  styleUrls: ['../../../can/parameters/list/can-parameters.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SignalParametersComponent implements OnInit, OnDestroy {
  public gridParams!: IconActionsCellRendererParams;
  public externalFilters!: FilterModel;
  public gridConfig: GridOptions = {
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
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getFilterValues(params, params.column.getColId());
          }
        },
        hide: true,
        minWidth: 140,
        width: 140
      },
      {
        headerName: 'Sampling Frequency',
        field: 'samplingFrequency',
        minWidth: 120,
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        hide: true
      },
      {
        headerName: 'Used in Template',
        field: 'usedInTemplate',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agSetColumnFilter',
        filterParams: {
          values: (params: SetFilterValuesFuncParams) => {
            this.getFilterValues(params, params.column.getColId());
          },
          valueFormatter: booleanValueFormatter
        },
        hide: true,
        minWidth: 120
      },
      {
        headerName: 'Actions',
        colId: 'actions',
        cellClass: 'ag-right-aligned-cell',
        headerClass: 'ag-right-aligned-header',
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
              isHidden: () => !this.permissionsService.hasPermissions([PERMISSIONS.CAN_PARAMETERS_TEMPLATES_CREATE]),
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.gridParams = params!;

                const dialogRef = this.cnhDialog.open(CopyDialogComponent, {
                  width: CnhDialogSize.XS,
                  data: {
                    header: 'Copy Super Signal Parameter',
                    inputLabel: 'Parameter Name',
                    inputValue: `Copy of ${params?.data.name}`
                  }
                });

                dialogRef.closed.subscribe(parameterName => {
                  if (parameterName) {
                    this.copyParameter(parameterName as string, params!);
                  }
                });
              }
            },
            {
              iconName: 'edit-3',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.router.navigate(['/parameters/signal/list/edit', params?.data.id]);
              },
              isHidden: () => !this.permissionsService.hasPermissions([PERMISSIONS.CAN_PARAMETERS_TEMPLATES_UPDATE]),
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
              isHidden: () => !this.permissionsService.hasPermissions([PERMISSIONS.CAN_PARAMETERS_TEMPLATES_DELETE]),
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
      if (
        !this.permissionsService.hasPermissions([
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
    }
  };
  @ViewChild('canParametersGridRef')
  private canParametersGridRef!: AgGridTemplateComponent;
  private unsubscribeAll: Subject<void> = new Subject();

  private getFilterValues(params: SetFilterValuesFuncParams, colId: string): void {
    this.parametersService.getFilterValues(PARAMETERS_TYPES.signal, colId).subscribe(data => {
      params.success(data);
    });
  }

  constructor(
    private router: Router,
    public parametersService: ParametersService,
    private sharedDataService: SharedDataService,
    private cd: ChangeDetectorRef,
    private messageService: MessageService,
    private cnhDialog: CnhDialog,
    private permissionsService: PermissionsService
  ) {}

  ngOnInit(): void {
    this.subscribeOnSearch();
  }

  ngOnDestroy(): void {
    this.sharedDataService.setData('');
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public copyParameter(name: string, params: IconActionsCellRendererParams): void {
    const reqBody: Parameter = { ...this.gridParams.data, name };

    this.parametersService
      .createCanParameterTemplates([reqBody])
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe((copyData: Parameter[]) => {
        const copyItem = { ...params, data: copyData[0] } as IconActionsCellRendererParams;
        const messageData: DeleteMessageData<IconActionsCellRendererParams> = {
          deletedItem: copyItem,
          position: params!.rowIndex,
          type: 'copy'
        };

        this.showMessage(`Copy of ${this.gridParams.data.name} has been created!`, messageData);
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
        message: `Super Signal Parameter will be deleted from the system. The action: <br>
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
        this.callHardDeleteService(params);
      }
    });
  }

  public callHardDeleteService(params: IconActionsCellRendererParams): void {
    this.parametersService
      .deleteParameterById(params?.data.id)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(() => {
        this.showMessage(`${params?.data.name} was successfully deleted`);
        params?.api.sizeColumnsToFit();
        params?.api.refreshServerSide({ purge: true });
      });
  }

  private showMessage(summary: string, data?: DeleteMessageData<IconActionsCellRendererParams>): void {
    this.messageService.add({
      severity: 'success',
      key: 'can-list-parameters-msg',
      life: getMessageDisplayTime(summary),
      ...(data && { data }),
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
