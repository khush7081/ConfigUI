import {
  ChangeDetectionStrategy,
  Component,
  Input,
  Output,
  OnInit,
  EventEmitter,
  OnDestroy,
  OnChanges
} from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import {
  CellValueChangedEvent,
  GridApi,
  GridOptions,
  GridReadyEvent,
  IServerSideDatasource,
  IServerSideGetRowsParams,
  SelectionChangedEvent,
  VirtualRowRemovedEvent
} from 'ag-grid-community';
import { MessageService } from 'primeng/api';
import { DEFAULT_GRID_SETTINGS, ITEMS_PER_PAGE, PER_PAGE_OPTIONS } from '@constants/grid.constants';
import { DropdownChangeEvent, FilterModel } from '@interfaces/grid.interface';
import { getMessageDisplayTime } from '../../../utils/utils';

@Component({
  selector: 'cpm-ag-grid-template',
  templateUrl: './ag-grid-template.component.html',
  styleUrls: ['./ag-grid-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgGridTemplateComponent implements OnInit, OnChanges, OnDestroy {
  @Input() gridService!: any;
  @Input() serverSideStoreType: string = 'partial';
  @Input() rowData!: any;
  @Input() gridName!: string;
  @Input() columnDefs: any;
  @Input() externalFilters!: FilterModel;
  @Input() gridConfig!: GridOptions;
  @Input() serviceParam!: any;
  @Input() searchModel!: any;

  public gridOptions!: GridOptions;
  public itemsPerPage: number = ITEMS_PER_PAGE;
  public perPageOptions: number[] = PER_PAGE_OPTIONS;

  private dataSubscription: Subscription | undefined;
  public gridApi!: GridApi;
  private dataSource: IServerSideDatasource = {
    getRows: (params: IServerSideGetRowsParams) => {
      const queryParams = {
        limit: this.itemsPerPage,
        ...params.request,
        serviceParam: this.serviceParam,
        searchModel: this.searchModel
      };
      params.api.showLoadingOverlay();
      this.dataSubscription = this.gridService(queryParams).subscribe(
        (data: any) => {
          params.success({
            rowData: data.items,
            rowCount: data.totalRecords
          });
          params.api.paginationSetPageSize(this.itemsPerPage);
          params.api.sizeColumnsToFit();
          params.api.hideOverlay();
          if (!data.items.length) {
            params.api.showNoRowsOverlay();
          }
        },
        (error: HttpErrorResponse) => {
          params.success({
            rowData: [],
            rowCount: 0
          });
          params.api.hideOverlay();
          params.api.showNoRowsOverlay();

          const message = `${error.status} ${error.statusText}`;

          this.messageService.add({
            key: 'grid-message',
            severity: 'error',
            summary: message,
            life: getMessageDisplayTime(message)
          });
        }
      );
    }
  };

  @Output() cellValueChanged = new EventEmitter<CellValueChangedEvent>();
  @Output() virtualRowRemoved = new EventEmitter<VirtualRowRemovedEvent>();
  @Output() selectionChanged = new EventEmitter<SelectionChangedEvent>();

  ngOnInit(): void {
    this.setGridOptions();
  }

  constructor(private http: HttpClient, private messageService: MessageService) {}

  ngOnChanges(): void {
    if (this.externalFilters) {
      this.gridApi?.setFilterModel(this.externalFilters);
    }
    if (this.searchModel) {
      this.gridApi.setServerSideDatasource(this.dataSource);
    }
  }

  public onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    this.gridApi.setServerSideDatasource(this.dataSource);
    this.gridApi.onFilterChanged();
  }

  public updatePageSize(event: DropdownChangeEvent): void {
    this.gridApi.paginationSetPageSize(event.value);
    this.gridApi['gridOptionsWrapper'].setProperty('cacheBlockSize', event.value);
    this.gridApi.setServerSideDatasource(this.dataSource);
  }

  private setGridOptions(): void {
    const passedPageSize = this.gridConfig?.paginationPageSize || ITEMS_PER_PAGE;
    this.itemsPerPage = passedPageSize;

    this.gridOptions = {
      ...DEFAULT_GRID_SETTINGS,
      ...this.gridConfig,
      paginationPageSize: passedPageSize
    };
  }

  public sizeColumnsToFit(): void {
    setTimeout(() => {
      this.gridApi.sizeColumnsToFit();
    });
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
