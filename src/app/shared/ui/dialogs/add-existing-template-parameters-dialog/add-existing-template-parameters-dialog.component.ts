import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { GridOptions } from 'ag-grid-community';
import { DEFAULT_GRID_SETTINGS } from '@constants/grid.constants';
import { ToggleButtonCellRendererComponent } from '../../ag-grid/components/cell-renderer/toggle-button-cell-renderer/toggle-button-cell-renderer.component';
import { CellRendererEvent, ToggleButtonCellRendererParams } from '@interfaces/cell-renderer.interface';
import { Parameter } from '../../../../modules/parameters/services/parameters.models';
import { ParametersService } from '../../../../modules/parameters/services/parameters.service';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { FilterModel } from '@interfaces/grid.interface';
import { DialogRef } from '@cnh/design-system';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { ApiFilterModel } from '@interfaces/filters.interface';

@Component({
  selector: 'cpm-add-exisitng-template-parameters-dialog',
  templateUrl: './add-existing-template-parameters-dialog.component.html',
  styleUrls: ['./add-existing-template-parameters-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddExistingTemplateParametersDialogComponent implements OnInit, OnDestroy {
  public parameters: Parameter[] = [];
  public externalGridModalFilters!: FilterModel;
  public parametersTypes = PARAMETERS_TYPES;
  public searchValueChanged: Subject<string> = new Subject<string>();
  public unsubscribeAll: Subject<void> = new Subject<void>();
  public filter!: ApiFilterModel;
  public canParamsGridConfig: GridOptions = {
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef,
      suppressMenu: true,
      sortable: false,
      resizable: false
    },
    columnDefs: [
      {
        headerName: 'CAN Parameter Name',
        field: 'name',
        minWidth: 197,
        flex: 1
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 180
      },
      {
        headerName: 'Line (Bus)',
        field: 'line',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        minWidth: 90
      },
      {
        headerName: 'Bit Length',
        field: 'bitlen',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        minWidth: 86
      },
      {
        headerName: 'Start Bit',
        field: 'startbit',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        minWidth: 86
      },
      {
        headerName: 'Resolution',
        field: 'resolution',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        minWidth: 90,
        maxWidth: 90
      },
      {
        headerName: 'Offset',
        field: 'offset',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        minWidth: 70,
        maxWidth: 70
      },
      {
        headerName: '',
        cellClass: 'ag-center-aligned-cell',
        minWidth: 100,
        maxWidth: 100,
        menuTabs: [],
        cellRenderer: ToggleButtonCellRendererComponent,
        cellRendererParams: {
          primaryButton: {
            label: 'Add',
            command: ({ params }: CellRendererEvent<ToggleButtonCellRendererParams>) => {
              this.parameters.push(params?.data);
            }
          },
          secondaryButton: {
            label: 'Remove',
            command: ({ params }: CellRendererEvent<ToggleButtonCellRendererParams>) => {
              this.parameters = this.parameters.filter((parameter: Parameter) => parameter.id !== params?.data.id);
            }
          },
          selectedItems: () => this.parameters
        }
      }
    ]
  };
  public signalParamsGridConfig: GridOptions = {
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef,
      suppressMenu: true,
      sortable: false,
      resizable: false
    },
    columnDefs: [
      {
        headerName: 'Display Name',
        field: 'displayName',
        minWidth: 200,
        flex: 1
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 195
      },
      {
        headerName: 'URI',
        field: 'uri',
        minWidth: 238
      },
      {
        headerName: 'Parameter',
        field: 'parameter',
        minWidth: 180
      },
      {
        headerName: '',
        cellClass: 'ag-center-aligned-cell',
        minWidth: 100,
        maxWidth: 100,
        menuTabs: [],
        cellRenderer: ToggleButtonCellRendererComponent,
        cellRendererParams: {
          primaryButton: {
            label: 'Add',
            command: ({ params }: CellRendererEvent<ToggleButtonCellRendererParams>) => {
              this.parameters.push(params?.data);
            }
          },
          secondaryButton: {
            label: 'Remove',
            command: ({ params }: CellRendererEvent<ToggleButtonCellRendererParams>) => {
              this.parameters = this.parameters.filter((parameter: Parameter) => parameter.id !== params?.data.id);
            }
          },
          selectedItems: () => this.parameters
        }
      }
    ]
  };

  constructor(
    public parametersService: ParametersService,
    private cd: ChangeDetectorRef,
    @Inject(DIALOG_DATA) public data: { currentParamsType: string; selectedParameters: Parameter[] },
    private dialogRef: DialogRef
  ) {}

  private _searchValue: string = '';

  get searchValue(): string {
    return this._searchValue;
  }

  set searchValue(value: string) {
    this.searchValueChanged.next(value);
    this._searchValue = value;
  }

  ngOnInit(): void {
    this.observeSearchValueModal();

    const parameter = this.data.selectedParameters.map(p => p.id!);
    if (parameter.length) {
      this.filter = { field: 'id', operator: '!=', values: parameter };
    }
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public saveChanges(): void {
    this.resetSearch();
    this.dialogRef.close(this.parameters);
  }

  private observeSearchValueModal(): void {
    this.searchValueChanged.pipe(debounceTime(300), takeUntil(this.unsubscribeAll)).subscribe(data => {
      this.externalGridModalFilters = {
        name: {
          filterType: 'text',
          type: 'contains',
          filter: data
        }
      };
      this.cd.detectChanges();
    });
  }

  private resetSearch(): void {
    this.searchValue = '';
    this.externalGridModalFilters = {};
  }
}
