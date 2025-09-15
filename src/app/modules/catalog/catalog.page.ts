import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FilterModel } from '@interfaces/grid.interface';
import { interval, Subject } from 'rxjs';
import { debounceTime, mergeMap, takeUntil, takeWhile } from 'rxjs/operators';
import { FormControl } from '@angular/forms';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { ImportDataModalComponent } from './components/import-data-modal/import-data-modal.component';
import { GridOptions } from 'ag-grid-enterprise';
import { CatalogService } from './services/catalog.service';
import { CatalogDetail } from './services/catalog.model';
import { MessageService } from '@cnh/design-system/api';
import { AgGridTemplateComponent } from '../../shared/ui/ag-grid/ag-grid-template.component';
import { DDI_STATUSES } from '@constants/ddi.constants';
import { PERMISSIONS } from '@constants/permissions';
import { getMessageDisplayTime } from '../../utils/utils';

@Component({
  selector: 'cpm-catalog-page',
  templateUrl: './catalog.page.html',
  styleUrls: ['./catalog.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CatalogPage implements OnInit, OnDestroy {
  @ViewChild('DDICatalogGridRef') ddiCatalogGridRef!: AgGridTemplateComponent;
  public ddiStatuses = DDI_STATUSES;
  private unsubscribeAll: Subject<void> = new Subject();
  public updatedDetail: string = '';
  public searchValue: FormControl = new FormControl('');
  public externalFilters!: FilterModel;
  public permissions = PERMISSIONS;

  constructor(
    public catalogService: CatalogService,
    public messageService: MessageService,
    private cd: ChangeDetectorRef,
    private cnhDialog: CnhDialog
  ) {}
  public gridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'DD Entity Number',
        field: 'ddEntityNumber',
        headerClass: 'ag-header-text-wrap',
        suppressMenu: true,
        pinned: 'left',
        minWidth: 100,
        maxWidth: 100
      },
      {
        headerName: 'DD Entity Name',
        suppressMenu: true,
        pinned: 'left',
        field: 'ddEntityName',
        minWidth: 400
      },
      {
        headerName: 'Definition',
        field: 'definition',
        suppressMenu: true,
        minWidth: 400
      },
      {
        headerName: 'Comment',
        field: 'comment',
        suppressMenu: true,
        minWidth: 400
      },
      {
        headerName: 'Typically Used by Device Class(es)',
        headerClass: 'ag-header-text-wrap',
        field: 'usedByClasses',
        suppressMenu: true,
        minWidth: 180
      },
      {
        headerName: 'Unit',
        field: 'unit',
        suppressMenu: true,
        minWidth: 130,
        width: 130
      },
      {
        headerName: 'Unit Name',
        field: 'unitName',
        sortable: false,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Bit Resolution',
        field: 'bitResolution',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'SAE SPN',
        field: 'saeSpn',
        sortable: false,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'CANbus Range Min',
        headerClass: 'ag-header-text-wrap',
        field: 'canBusRangeMin',
        sortable: false,
        suppressMenu: true,
        minWidth: 120
      },
      {
        headerName: 'CANbus Range Max',
        headerClass: 'ag-header-text-wrap',
        field: 'canBusRangeMax',
        sortable: false,
        suppressMenu: true,
        minWidth: 120
      },
      {
        headerName: 'Display Range Min',
        headerClass: 'ag-header-text-wrap',
        field: 'displayRangeMin',
        sortable: false,
        suppressMenu: true,
        minWidth: 120
      },
      {
        headerName: 'Display Range Max',
        headerClass: 'ag-header-text-wrap',
        field: 'displayRangeMax',
        sortable: false,
        suppressMenu: true,
        minWidth: 120
      },
      {
        headerName: 'Submit By',
        field: 'submitBy',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Submit Date',
        field: 'submitDate',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Submit Company',
        field: 'submitCompany',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Revision Number',
        headerClass: 'ag-header-text-wrap',
        field: 'revisionNumber',
        sortable: false,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Current Status',
        field: 'currentStatus',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Status Date',
        field: 'statusDate',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Status Comment',
        field: 'statusComments',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Attachments',
        field: 'attachments',
        sortable: false,
        suppressMenu: true,
        minWidth: 150
      }
    ],
    sideBar: {
      toolPanels: [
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
    }
  };

  ngOnInit(): void {
    this.subscribeOnSearch();

    this.getCatalogStatus();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public importData(): void {
    const dialogRef = this.cnhDialog.open(ImportDataModalComponent, {
      width: CnhDialogSize.M,
      id: 'import-data-dialog'
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        this.updatedDetail = this.ddiStatuses.pending;
        this.observeCatalogStatus();
      }
    });
  }

  private showMessage(severity: string, summary: string): void {
    this.messageService.add({
      key: 'DDIs-catalog-msg',
      life: getMessageDisplayTime(summary),
      severity,
      summary
    });
  }

  private subscribeOnSearch(): void {
    this.searchValue.valueChanges.pipe(takeUntil(this.unsubscribeAll), debounceTime(300)).subscribe(filter => {
      this.externalFilters = {
        ddEntityNumber: {
          filterType: 'text',
          type: 'equals',
          filter
        },
        ddEntityName: {
          filterType: 'text',
          type: 'equals',
          filter
        }
      };
      this.cd.detectChanges();
    });
  }

  private observeCatalogStatus(): void {
    interval(3000)
      .pipe(
        takeUntil(this.unsubscribeAll),
        takeWhile(() => this.updatedDetail === this.ddiStatuses.pending),
        mergeMap(() => this.catalogService.getCatalogStatus())
      )
      .subscribe(({ lastStatus, lastSuccessDate }: CatalogDetail) => {
        if (lastStatus.status === this.ddiStatuses.success) {
          this.updatedDetail = lastSuccessDate;
          this.ddiCatalogGridRef.gridApi.refreshServerSide({ purge: true });
          this.showMessage('success', 'DDIs Catalog has been imported successfully!');
        }

        if (lastStatus.status === this.ddiStatuses.failed || lastStatus.status === this.ddiStatuses.updateFailed) {
          this.updatedDetail = lastSuccessDate;
          this.showMessage('error', 'DDIs Catalog has not been imported due to some issue.');
        }
      });
  }

  private getCatalogStatus(): void {
    this.catalogService
      .getCatalogStatus()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(({ lastStatus, lastSuccessDate }: CatalogDetail) => {
        if (lastStatus.status === this.ddiStatuses.pending) {
          this.updatedDetail = this.ddiStatuses.pending;
          this.observeCatalogStatus();
        } else {
          this.updatedDetail = lastSuccessDate;
        }
      });
  }
}
