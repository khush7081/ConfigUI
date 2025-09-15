export const VISIBILITY_STATUSES = [
  { label: 'Always', value: 'ALWAYS' },
  { label: 'Running', value: 'RUNNING' },
  { label: 'On', value: 'ON' },
  { label: 'Moving', value: 'MOVING' },
  { label: 'Never', value: 'NEVER' }
];

export const LINES = [
  { label: '0', value: 0 },
  { label: '1', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 }
];

export const COUNT_CONDITIONS = [
  { label: 'eq', value: 'eq' },
  { label: 'lt', value: 'lt' },
  { label: 'gt', value: 'gt' },
  { label: 'lte', value: 'lte' },
  { label: 'gte', value: 'gte' },
  { label: 'neq', value: 'neq' }
];

export const REPORT_TYPES = [
  { label: 'Min', value: 'min' },
  { label: 'Max', value: 'max' },
  { label: 'Avg', value: 'avg' },
  { label: 'Last', value: 'last' },
  { label: 'Histogram', value: 'histogram' },
  { label: 'Count', value: 'count' },
  { label: 'None', value: 'none' },
  { label: 'Mavg', value: 'mavg' }
];

export const NUMERICTYPES = [
  { label: 'Int32', value: 'Int32' },
  { label: 'Float64', value: 'Float64' }
];

export const INPUT_TYPES = [
  'RAW_FREQUENCY',
  'RAW_ANALOG',
  'BATTERY_VOLTAGE',
  'GPS_SPEED',
  'RAW_DIGITAL',
  'RAW_ANALOG_BATTERY'
];

export const PARAMETER_GROUPS: string[] = [
  'Application',
  'Driveline',
  'Engine',
  'Fuel/DEF',
  'G/F/F/T',
  'General',
  'Harvest',
  'Hitch/PTO',
  'Operation Setting/Status',
  'Other',
  'Hidden'
];

export const IMPORT_PARAMETERS_COMPLETED_KEY: string = 'import-parameters-completed-key';

export const PARAMETER_OPERATORS: string[] = ['+', '-', '*', '/'];

export enum RecordSelectionAction {
  add = 'added',
  remove = 'removed'
}

export const DISPLAY_UNIT_CODES = {
  MET: 'MetMu',
  IMP: 'ImpMu',
  ENG: 'EngMu',
  MET_CONV: 'MetConv',
  IMP_CONV: 'ImpConv',
  ENG_CONV: 'EngConv'
};
