import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { GridOptions } from 'ag-grid-community';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
@Component({
  selector: 'cpm-import-param-prev',
  templateUrl: './import-param-prev.component.html'
})
export class ImportParamPrevComponent {
  @Input() rowData!: any[];
  @Input() form!: UntypedFormGroup;

  public paramsGridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'Parameter Type',
        field: 'parameterType',
        filter: 'agSetColumnFilter',
        minWidth: 180
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        minWidth: 180
      },
      {
        headerName: 'Parameter Name',
        field: 'name',
        suppressColumnsToolPanel: true,
        minWidth: 180
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 170
      },

      {
        headerName: 'Line (Bus)',
        field: 'line',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agSetColumnFilter',
        minWidth: 100
      },
      {
        headerName: 'Bit Length',
        field: 'bitlen',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Start Bit',
        field: 'startbit',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Resolution',
        field: 'resolution',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Offset',
        field: 'offset',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 90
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
      }
    ],
    rowModelType: 'clientSide'
  };

  constructor(public parametersService: ParametersService, private cd: ChangeDetectorRef) {}
}
