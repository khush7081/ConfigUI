import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { GridOptions, ICellRendererParams } from 'ag-grid-community';
import { IconActionsCellRendererComponent } from '../../shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { DBCService } from './services/dbc.service';
import { FilterModel } from '@interfaces/grid.interface';
import { interval, Subject } from 'rxjs';
import { debounceTime, mergeMap, takeUntil, takeWhile } from 'rxjs/operators';
import { FormControl } from '@angular/forms';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { ImportDBCModalComponent } from './import/import-dbc-modal.component';
import { DbcStatusCellRendererComponent } from './components/dbc-status-cell-renderer/dbc-status-cell-renderer.component';
import { EmailCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/email-cell-renderer/email-cell-renderer.component';
import { DateCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/date-cell-renderer/date-cell-renderer.component';
import { DBCTechTypes } from './services/dbc.model';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import { AgGridTemplateComponent } from 'src/app/shared/ui/ag-grid/ag-grid-template.component';
import { CatalogDetail } from '../catalog/services/catalog.model';
import { DDI_STATUSES } from '@constants/ddi.constants';
import { PERMISSIONS } from '@constants/permissions';
import { getMessageDisplayTime } from '../../utils/utils';

@Component({
  selector: 'cpm-dbc-page',
  templateUrl: './dbc.page.html',
  styleUrls: ['./dbc.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DbcPage implements OnInit, OnDestroy {
  constructor(
    public dbcService: DBCService,
    private cd: ChangeDetectorRef,
    private cnhDialog: CnhDialog,
    private messageService: MessageService
  ) {}

  @ViewChild('DbcGridRef') dbcGridRef!: AgGridTemplateComponent;
  private unsubscribeAll: Subject<void> = new Subject();
  public updatedDetail: string = '';
  public dbcStatuses = DDI_STATUSES;
  public permissions = PERMISSIONS;
  public searchValue: FormControl = new FormControl('');
  public externalFilters!: FilterModel;
  public showCanParameterOfTechType: boolean = false;
  public selectedTechType!: DBCTechTypes;
  public items: MenuItem[] = [
    {
      label: 'Tech Types',
      command: () => {
        this.showCanParameterOfTechType = false;
      }
    }
  ];

  public gridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'Tech Type ID',
        field: 'destinationCatalog',
        minWidth: 180,
        suppressMenu: true
      },
      {
        headerName: '# of Parameters',
        field: 'parametersCount',
        suppressMenu: true,
        minWidth: 200
      },
      {
        headerName: 'Last Success Import Date',
        headerClass: 'ag-header-text-wrap',
        field: 'lastSuccessDate',
        suppressMenu: true,
        minWidth: 150,
        cellRenderer: DateCellRendererComponent
      },
      {
        headerName: 'Last Success Imported By',
        field: 'lastSuccessImportedBy',
        suppressMenu: true,
        minWidth: 200,
        cellRenderer: EmailCellRendererComponent
      },
      {
        headerName: 'Recent Import Date',
        headerClass: 'ag-header-text-wrap',
        field: 'lastStatus.statusDate',
        suppressMenu: true,
        minWidth: 180,
        cellRenderer: DateCellRendererComponent
      },
      {
        headerName: 'Recent Imported By',
        field: 'lastStatus.importedBy',
        suppressMenu: true,
        minWidth: 200,
        cellRenderer: EmailCellRendererComponent
      },
      {
        headerName: 'Import Status',
        field: 'lastStatus.status',
        suppressMenu: true,
        minWidth: 150,
        maxWidth: 150,
        cellRenderer: DbcStatusCellRendererComponent
      },
      {
        headerName: 'Actions',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressColumnsToolPanel: true,
        suppressMenu: true,
        suppressFiltersToolPanel: true,
        suppressMovable: true,
        resizable: false,
        sortable: false,
        minWidth: 172,
        maxWidth: 172,
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: (rowParams: ICellRendererParams) => ({
          actions: [
            {
              iconLeft: 'eye',
              buttonWithIcon: true,
              label: 'View Parameters',
              disabled: rowParams.data.lastStatus.status.toLowerCase() !== 'success',
              tooltip: {
                text:
                  rowParams.data.lastStatus.status.toLowerCase() === 'success'
                    ? ''
                    : 'Available after parameter successful import',
                position: 'bottom'
              },
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.selectedTechType = params?.data;
                this.showCanParameterOfTechType = true;
              }
            }
          ]
        })
      }
    ],
    rowHeight: 56
  };

  ngOnInit(): void {
    this.subscribeOnSearch();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public importDBC(): void {
    const dialogRef = this.cnhDialog.open(ImportDBCModalComponent, {
      width: CnhDialogSize.M,
      id: 'import-dbc-dialog'
    });

    dialogRef.closed.subscribe(data => {
      this.updatedDetail = this.dbcStatuses.pending;
      const techType = data as string;
      this.observeCatalogStatus(techType);
    });
  }

  private observeCatalogStatus(techType: string): void {
    interval(3000)
      .pipe(
        takeUntil(this.unsubscribeAll),
        takeWhile(() => this.updatedDetail === this.dbcStatuses.pending),
        mergeMap(() => this.dbcService.getDBCStatus(techType))
      )
      .subscribe(({ lastStatus, lastSuccessDate }: CatalogDetail) => {
        this.updatedDetail = lastSuccessDate;
        if (lastStatus.status === this.dbcStatuses.success) {
          this.dbcGridRef.gridApi.refreshServerSide({ purge: true });
          this.showMessage('success', 'DBC File has been imported successfully!');
        }

        if (lastStatus.status === this.dbcStatuses.failed || lastStatus.status === this.dbcStatuses.updateFailed) {
          this.showMessage('error', 'DBC File has not been imported due to some issue.');
        }
      });
  }

  private showMessage(severity: string, summary: string): void {
    this.messageService.add({
      key: 'DBC-parameters-msg',
      life: getMessageDisplayTime(summary),
      severity,
      summary
    });
  }

  private subscribeOnSearch(): void {
    this.searchValue.valueChanges.pipe(takeUntil(this.unsubscribeAll), debounceTime(300)).subscribe(filter => {
      this.externalFilters = {
        techTypeId: {
          filterType: 'text',
          type: 'equals',
          filter
        }
      };
      this.cd.detectChanges();
    });
  }
}
