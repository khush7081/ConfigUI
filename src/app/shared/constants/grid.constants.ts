import {
  ColDef,
  ColGroupDef,
  GridOptions,
  ModelUpdatedEvent,
  RowClassParams,
  ValueGetterParams
} from 'ag-grid-community';
import { LoadingOverlayComponent } from '../ui/ag-grid/components/loading-overlay/loading-overlay.component';
import { DateFilterComponent } from '../ui/ag-grid/components/column-filter/date-filter/date-filter.component';
import { clientGridBlankRowSorting, displayFieldValue } from '../../utils/utils';
import { IconActionsCellRendererComponent } from '../ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { ButtonStatusBarComponent } from '../ui/ag-grid/components/status-bar/button-status-bar/button-status-bar.component';
import { StatusBarButtonParams, StatusBarEvent } from '@interfaces/status-bar.interface';
import { METRIC_FUNCTIONS, PRIORITIES } from '@constants/profiles.constants';

export const ITEMS_PER_PAGE = 25;
export const PER_PAGE_OPTIONS: number[] = [25, 50, 100];

export const DEFAULT_GRID_SETTINGS: GridOptions = {
  suppressCellFocus: true,
  headerHeight: 40,
  rowHeight: 40,
  pagination: true,
  serverSideInfiniteScroll: true,
  rowModelType: 'serverSide',
  blockLoadDebounceMillis: 1,
  ensureDomOrder: true,
  suppressContextMenu: true,
  paginationPageSize: ITEMS_PER_PAGE,
  getRowStyle: (params: RowClassParams) => {
    if (params.data === undefined) {
      return { display: 'none' };
    }
    return;
  },
  onModelUpdated: (event: ModelUpdatedEvent) => {
    return event.api.getDisplayedRowCount() === 0 ? event.api.showNoRowsOverlay() : event.api.hideOverlay();
  },
  loadingOverlayComponent: LoadingOverlayComponent,
  icons: {
    menu: () => '<span class="ag-icon ag-icon-filter ag-header-icon ag-header-label-icon ag-filter-icon"></span>',
    first: () => `<div class="ag-icon-double-chevron">
                    <span class="ag-icon ag-icon-previous"></span>
                    <span class="ag-icon ag-icon-previous"></span>
                 </div>`,
    last: () => `<div class="ag-icon-double-chevron">
                    <span class="ag-icon ag-icon-next"></span>
                    <span class="ag-icon ag-icon-next"></span>
                 </div>`
  },
  defaultColDef: {
    cellStyle: { lineHeight: '40px' },
    editable: false,
    resizable: true,
    menuTabs: ['filterMenuTab'],
    filter: 'agTextColumnFilter',
    valueFormatter: params => displayFieldValue(params.value),
    filterParams: {
      suppressAndOrCondition: true,
      closeOnApply: true,
      buttons: ['reset', 'apply'],
      filterOptions: ['contains', 'equals', 'startsWith', 'endsWith']
    },
    sortable: true
  },
  components: {
    agDateInput: DateFilterComponent
  },
  onGridSizeChanged: params => params.api.sizeColumnsToFit()
};

export const EDITABLE_GRID_CONFIG: GridOptions = {
  pagination: false,
  singleClickEdit: true,
  suppressCellFocus: false,
  suppressLoadingOverlay: true,
  suppressNoRowsOverlay: true,
  stopEditingWhenCellsLoseFocus: true,
  domLayout: 'autoHeight',
  rowModelType: 'clientSide',
  defaultColDef: {
    resizable: false,
    suppressMovable: true,
    suppressMenu: true,
    sortable: false,
    editable: true,
    cellClass: ['ag-cell-full-width', 'ag-cell-border']
  },
  columnDefs: [
    {
      headerName: '',
      cellClass: 'ag-right-aligned-cell',
      minWidth: 52,
      maxWidth: 52,
      editable: false,
      cellRenderer: IconActionsCellRendererComponent
    }
  ],
  statusBar: {
    statusPanels: [
      {
        statusPanel: ButtonStatusBarComponent,
        align: 'left',
        statusPanelParams: {
          button: {
            label: 'Add New Value',
            iconLeft: 'plus',
            priority: 'transparent',
            size: 'sm',
            command: ({ params }: StatusBarEvent<StatusBarButtonParams>) => {
              params.api.applyTransaction({ add: [{}] });
            }
          }
        }
      }
    ]
  }
};

export const ROW_SELECTION_COLUMN_DEFINITION: ColDef = {
  headerName: '',
  minWidth: 44,
  maxWidth: 44,
  headerCheckboxSelection: true,
  checkboxSelection: true,
  suppressMenu: true,
  resizable: false
};

export const CONFIGURATION_SETUP_CAN_PARAMETERS: (ColDef | ColGroupDef)[] = [
  {
    headerName: 'Family Code',
    field: 'familyCode',
    minWidth: 235
  },
  {
    headerName: 'Message',
    field: 'canmsgid',
    minWidth: 140
  }
];

export const CONFIGURATION_SETUP_SIGNAL_PARAMETERS: (ColDef | ColGroupDef)[] = [
  {
    headerName: 'Display Name',
    field: 'displayName',
    comparator: (valueA: string, valueB: string) => {
      return clientGridBlankRowSorting(valueA, valueB);
    },
    minWidth: 170
  },
  {
    headerName: 'Family Code',
    field: 'familyCode',
    minWidth: 145
  },
  {
    headerName: 'URI',
    field: 'uri',
    minWidth: 200
  },
  {
    headerName: 'Sub-Payload',
    field: 'payloadpath',
    minWidth: 120
  },
  {
    headerName: 'Value Type',
    field: 'valueType',
    resizable: false,
    minWidth: 115
  }
];
export const CONFIGURATION_SETUP_SIGNAL_PARAMETERS_PCMX: (ColDef | ColGroupDef)[] = [
  {
    headerName: 'Display Name',
    field: 'displayName',
    cellRenderer: 'agGroupCellRenderer',
    cellClass: 'ag-cell-wrapper-expandable',
    valueGetter: (params: ValueGetterParams) => (params.node?.data.displayName ? params.node?.data.displayName : '—'),
    suppressColumnsToolPanel: true,
    pinned: 'left',
    comparator: (valueA: string, valueB: string) => {
      return clientGridBlankRowSorting(valueA, valueB);
    },
    minWidth: 170,
    onCellClicked: params => params.node.setExpanded(!params.node.expanded)
  },
  {
    headerName: 'Family Code',
    field: 'familyCode',
    minWidth: 145
  },
  {
    headerName: 'URI',
    field: 'uri',
    minWidth: 200
  },
  {
    headerName: 'Parameter Group',
    field: 'parameterGroup',
    minWidth: 200
  }
];

export const CONFIGURATION_SETUP_COMPLEX_PARAMETERS: (ColDef | ColGroupDef)[] = [
  {
    headerName: 'Family Code',
    field: 'familyCode',
    minWidth: 220
  }
];

export const CONFIGURATION_STATIC_TELEMETRY_PARAMETERS: (ColDef | ColGroupDef)[] = [
  {
    headerName: 'Display Name',
    field: 'displayName',
    cellClass: 'ag-cell-wrapper-expandable',
    cellRenderer: 'agGroupCellRenderer',
    minWidth: 250,
    pinned: 'left',
    suppressMovable: true,
    onCellClicked: params => params.node.setExpanded(!params.node.expanded)
  },
  {
    headerName: 'Description',
    field: 'description',
    minWidth: 400,
    hide: true // Note: hiding column as details are still not clear for description
  },
  {
    headerName: 'Parameter Group',
    field: 'parameterGroup',
    minWidth: 230
  }
];

export const getMetricLabel = (value: any, type: any): string => {
  if (type === 'function') {
    return METRIC_FUNCTIONS.filter(func => func.value === value).map(name => {
      return name.label;
    })[0];
  } else if (type === 'priority') {
    return PRIORITIES.filter(priority => priority.value === value).map(name => {
      return name.label;
    })[0];
  }

  return '';
};

export const SELECTION_MODE = { single: 'single', mulitple: 'multiple' };
