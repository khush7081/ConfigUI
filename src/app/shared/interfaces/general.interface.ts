import { CnhPanelMenuItem } from '@cnh/design-system/kit/components/panel-menu';
import { RemovedDutyData } from '@interfaces/grid.interface';
import { GridApi } from 'ag-grid-community';
import { Parameter } from '../../modules/parameters/services/parameters.models';
import { ShowOptions } from '@constants/general.constants';

export interface ParametersTypes {
  can: string;
  signal: string;
  complex: string;
  gps: string;
  system: string;
}

export interface ProfileParametersType {
  id: number;
  type: string;
  name: string;
  value: string;
}

export interface DeleteMessageData<T> {
  deletedItem: T;
  position: number;
  type?: string;
  linkedData?: RemovedDutyData;
  detailsRowPosition?: number;
}

export interface PaginationParams {
  take: number;
  skip: number;
}

export interface InputOption {
  label: string;
  value: string;
}

export interface PanelMenuOption extends CnhPanelMenuItem {
  value: string;
}

export interface ActivatedMenuItem {
  label: string;
  value: string;
}

export interface ActivatedMenu<T> {
  duty: T;
  can: T;
  mh: T;
  telemetry: T;
  faults: T;
  telemetryAndDuty: T;
  allProfiles: T;
}
export interface ConfirmationDialogData {
  header: string;
  acceptLabel: string;
  rejectLabel?: string;
  message: string;
}

export interface CopyDialogData {
  header: string;
  inputLabel: string;
  inputValue: string;
  placeholder?: string;
  buttonLabel?: string;
  description?: string;
  configurations?: any;
}

export interface DBCatalogTypes {
  dbc: string;
}

export interface DropdownGroupOption<T> {
  label: string;
  items: Array<T>;
}

export interface OperandFieldsGroupOptions {
  operandA: DropdownGroupOption<Parameter>[];
  operandB: DropdownGroupOption<Parameter>[];
}

export interface Metric {
  name: string;
  function: string;
  window: number;
  priority: number;
}

export interface GridApiItem {
  api: GridApi;
  tab: number;
}

export interface TelemetryGridApi<T> {
  canGridApi: T;
  signalGridApi: T;
  complexGridApi: T;
  gpsGridApi: T;
  // systemGridApi: T;
}

export interface ProductItemTypes {
  techType: string;
  vin: string;
}

export interface ProductType {
  name: string;
  type: string;
  livestreamMode: boolean;
}

export interface ProductItemErrorDialogData {
  productType: string;
  data: any;
  searchCount: number;
  showDataIn?: ShowOptions;
}

export interface RiotMetric {
  name: string;
  device: string;
  resource: string;
  window: number;
  function: string;
  metricName: string;
  category: string;
  canId: string;
  parameterId: string;
  configurationId: string;
  revision: string;
  artifactId: string | null;
  createdAt: Date;
  createdBy: string | null;
  updatedAt: Date;
  updatedBy: string | null;
}

export interface RequestBody {
  metrics: RiotMetric[];
}
