import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { FilterModel } from '@interfaces/grid.interface';
import { GridOptions } from 'ag-grid-community';
import { Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { DBCTechTypeParameters, DBCTechTypes } from '../../services/dbc.model';
import { DBCService } from '../../services/dbc.service';

@Component({
  selector: 'cpm-dbc-can-parameters',
  templateUrl: './dbc-can-parameters.component.html',
  styleUrls: ['./dbc-can-parameters.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DbcCanParametersComponent implements OnInit, OnDestroy {
  @Input() techType!: DBCTechTypes;
  private canParameterSubscription: Subscription | undefined;
  public canParameters!: Array<DBCTechTypeParameters>;
  public searchValue: FormControl = new FormControl('');
  public externalFilters!: FilterModel;
  public updatedDetail: string = '';

  public gridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'Parameter Name',
        field: 'signalName',
        pinned: 'left',
        suppressMenu: true,
        suppressColumnsToolPanel: true,
        minWidth: 200
      },
      {
        headerName: 'Line (Bus)',
        field: 'line',
        type: 'numericColumn',
        suppressMenu: true,
        minWidth: 120
      },
      {
        headerName: 'CAN Message ID',
        field: 'messageIdHex29Bits',
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Message ID Mask',
        field: 'messageIdMask',
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Data Filter',
        field: 'dataFilter',
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Data Filter Mask',
        field: 'dataFilterMask',
        suppressMenu: true,
        minWidth: 150
      },
      {
        headerName: 'Sampling Period (ms)',
        field: 'samplingPeriod',
        suppressMenu: true,
        type: 'numericColumn',
        headerClass: 'ag-header-text-wrap',
        minWidth: 120
      },
      {
        headerName: 'Start Bit',
        field: 'startBit',
        type: 'numericColumn',
        suppressMenu: true,
        minWidth: 110
      },
      {
        headerName: 'Bit Length',
        field: 'signalSize',
        type: 'numericColumn',
        suppressMenu: true,
        minWidth: 120
      },
      {
        headerName: 'Intel Byte Order',
        field: 'byteOrder',
        type: 'numericColumn',
        suppressMenu: true,
        headerClass: 'ag-header-text-wrap',
        minWidth: 120
      },
      {
        headerName: 'Resolution',
        field: 'resolution',
        type: 'numericColumn',
        suppressMenu: true,
        minWidth: 120
      },
      {
        headerName: 'Offset',
        field: 'offset',
        type: 'numericColumn',
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Min',
        field: 'minimum',
        suppressMenu: true,
        type: 'numericColumn',
        minWidth: 110,
        width: 110
      },
      {
        headerName: 'Max',
        field: 'maximum',
        suppressMenu: true,
        type: 'numericColumn',
        minWidth: 110,
        width: 110
      },
      {
        headerName: 'Value Table',
        field: 'valueTable',
        suppressMenu: true,
        minWidth: 140,
        width: 140
      },
      {
        headerName: 'Raw Unit Code',
        field: 'rawUnit',
        suppressMenu: true,
        minWidth: 140,
        width: 140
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

  constructor(public dbcService: DBCService, private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.subscribeOnSearch();
  }

  ngOnDestroy(): void {
    if (this.canParameterSubscription) {
      this.canParameterSubscription.unsubscribe();
    }
  }

  private subscribeOnSearch(): void {
    this.canParameterSubscription = this.searchValue.valueChanges.pipe(debounceTime(300)).subscribe(filter => {
      this.externalFilters = {
        techTypeId: {
          filterType: 'text',
          type: 'equals',
          filter
        }
      };
    });
    this.cd.detectChanges();
  }
}
