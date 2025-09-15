import { IStatusPanel } from 'ag-grid-community';

export interface DropdownChangeEvent {
  event: PointerEvent;
  value: number;
}

export interface BusAttributesGridRowData {
  key: string;
  value: string | number | boolean;
  dataType: string;
}

export interface FilterModelParams {
  filterType?: string;
  type?: string;
  filter?: string | number | string[];
  values?: string[] | number[];
}

export interface FilterModel {
  [key: string]: FilterModelParams;
}

export interface StatusPanel extends IStatusPanel {
  isStatusBarVisible?: boolean;
  hide?: () => void;
  hideShowMore?: () => void;
}

export interface EncodedValuesGridRow {
  label?: string;
  value?: number | null;
}

export interface DutyRowData {
  source: string;
  id: number;
  condition: string;
  value: number;
}

export interface DutyFormData {
  [key: string]: DutyRowData[];
}

export interface RemovedDutyData {
  [key: string]: {
    position: number;
    duty: DutyRowData;
  }[];
}

export interface RemovedDuty {
  position: number;
  duty: DutyRowData;
}

export interface DateRange {
  fromDate: string;
  toDate: string;
}

export interface GridConfigSortModel {
  colId: string;
  sort: string;
}

export interface GridConfigModel {
  sortModel: GridConfigSortModel[];
  filterModel: FilterModel;
  limit: number;
  startRow: number;
  searchModel?: any;
  isVisibleOnTop?: boolean;
}
