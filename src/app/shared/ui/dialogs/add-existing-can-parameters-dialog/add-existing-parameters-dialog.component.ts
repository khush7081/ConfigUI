import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { GridOptions } from 'ag-grid-community';
import { DEFAULT_GRID_SETTINGS } from '@constants/grid.constants';
import { ToggleButtonCellRendererComponent } from '../../ag-grid/components/cell-renderer/toggle-button-cell-renderer/toggle-button-cell-renderer.component';
import { CellRendererEvent, ToggleButtonCellRendererParams } from '@interfaces/cell-renderer.interface';
import { Parameter } from '../../../../modules/parameters/services/parameters.models';
import { ParametersService } from '../../../../modules/parameters/services/parameters.service';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { DialogRef } from '@cnh/design-system';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { DEVICE_TYPES } from '@constants/profiles.constants';

@Component({
  selector: 'cpm-add-existing-parameters-dialog',
  templateUrl: './add-existing-parameters-dialog.component.html',
  styleUrls: ['./add-existing-parameters-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddExistingParametersDialogComponent implements OnInit, OnDestroy {
  public parameters: Parameter[] = [];
  public searchModel!: any;
  public parametersTypes = PARAMETERS_TYPES;
  public searchValueChanged: Subject<string> = new Subject<string>();
  public unsubscribeAll: Subject<void> = new Subject<void>();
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
        headerName: 'Message',
        field: 'canmsgid',
        minWidth: 160,
        hide: this.data?.deviceType !== DEVICE_TYPES.PCMX && this.data?.deviceType !== DEVICE_TYPES.PCMR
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
        maxWidth: 90,
        hide: this.data?.deviceType === DEVICE_TYPES.PCMX || this.data?.deviceType === DEVICE_TYPES.PCMR
      },
      {
        headerName: 'Offset',
        field: 'offset',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        minWidth: 70,
        maxWidth: 70,
        hide: this.data?.deviceType === DEVICE_TYPES.PCMX || this.data?.deviceType === DEVICE_TYPES.PCMR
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
        minWidth: 195,
        flex: 1
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 145
      },
      {
        headerName: 'URI',
        field: 'uri',
        minWidth: 238
      },
      {
        headerName: 'Parameter',
        field: 'parameter',
        minWidth: 150
      },
      {
        headerName: 'Frequency',
        field: 'samplingFrequency',
        minWidth: 80,
        hide: this.data?.deviceType !== DEVICE_TYPES.PCMX && this.data?.deviceType !== DEVICE_TYPES.PCMR
      },
      {
        headerName: '',
        cellClass: 'ag-center-aligned-cell',
        minWidth: 100,
        maxWidth: 100,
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
    @Inject(DIALOG_DATA) public data: { currentParamsType: string; deviceType: string },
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
      if (data) {
        const fieldName = this.data.currentParamsType === this.parametersTypes.can ? 'name' : 'displayName';
        this.searchModel = {
          condition: 'or',
          [fieldName]: {
            filterType: 'text',
            type: 'contains',
            filter: data
          },
          familyCode: {
            filterType: 'text',
            type: 'contains',
            filter: data
          }
        };
      } else if (this.searchModel) {
        this.searchModel = {};
      }
      this.cd.detectChanges();
    });
  }

  private resetSearch(): void {
    this.searchValue = '';
    this.searchModel = {};
  }
}
