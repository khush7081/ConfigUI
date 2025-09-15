import { CanLine, ProfileSelection } from '../../modules/profiles/services/profiles.model';
import { CanStepComponent } from '../../modules/profiles/single-profile/components/steps/can-step/can-step.component';
import { DutyStepComponent } from '../../modules/profiles/single-profile/components/steps/duty-step/duty-step.component';
import { PARAMETERS_TYPES, PROFILES_TYPES } from '@constants/general.constants';
import { InputOption, ProfileParametersType } from '@interfaces/general.interface';
import { OPERATORS, WILDCARDS } from '@constants/filters.constants';
import {
  AdvancedFiltersDateTypeModel,
  AdvancedFiltersModels,
  ApiFilterModel,
  Wildcard
} from '@interfaces/filters.interface';
import { DutyTreeStepComponent } from '../../modules/profiles/single-profile/components/steps/duty-tree-step/duty-tree-step.component';
import { TelemetryStepComponent } from '../../modules/profiles/single-profile/components/steps/telemetry-step/telemetry-step.component';

export const PCM_DEVICE_PROFILES: ProfileSelection[] = [
  {
    label: 'CAN Profile',
    value: 'can',
    path: 'can',
    icon: 'activity',
    type: PROFILES_TYPES.can,
    component: CanStepComponent,
    selected: true,
    disabled: true,
    profileTypes: [PROFILES_TYPES.can, PROFILES_TYPES.mh],
    profileTypesForActivationCall: [PROFILES_TYPES.can, PROFILES_TYPES.mh]
  },
  {
    label: 'Duty Profile',
    value: 'duty',
    path: 'duty',
    icon: 'tool',
    type: PROFILES_TYPES.duty,
    component: DutyStepComponent,
    selected: false,
    disabled: false,
    profileTypes: [PROFILES_TYPES.duty],
    profileTypesForActivationCall: [PROFILES_TYPES.duty]
  }
];

export const CM1X_DEVICE_PROFILES = PCM_DEVICE_PROFILES.map((item: ProfileSelection) => ({
  ...item,
  selected: true,
  disabled: true
}));

export const PCMR_DEVICE_PROFILES: ProfileSelection[] = [
  {
    label: 'Telemetry',
    value: 'can',
    path: 'can',
    icon: 'activity',
    type: PROFILES_TYPES.metrics,
    component: TelemetryStepComponent,
    selected: true,
    disabled: true,
    profileTypes: ['CAN_DRIVER_SPN', 'CAN_DRIVER_CFC', 'PF_DRIVER', 'COMPLEX', 'METRICS'],
    profileTypesForActivationCall: [
      'CAN_DRIVER_SPN',
      'CAN_DRIVER_GNSS',
      'CAN_DRIVER_CFC',
      'CAN_DRIVER_DM1',
      'PF_DRIVER',
      'COMPLEX',
      'METRICS',
      'SYS_DRIVER',
      'GPS_DRIVER',
      'GATEWAY_LOSSLESS',
      'GATEWAY_CLOCK'
    ]
  },
  {
    label: 'Duty',
    value: 'duty',
    path: 'duty',
    icon: 'tool',
    type: PROFILES_TYPES.duty,
    component: DutyTreeStepComponent,
    selected: false,
    disabled: false,
    inactive: false,
    tooltip: 'Available only if Telemetry is selected.',
    profileTypes: ['DUTY'],
    profileTypesForActivationCall: ['DUTY'],
    dependsOn: ['CAN_DRIVER_SPN', 'CAN_DRIVER_CFC', 'PF_DRIVER', 'COMPLEX', 'METRICS']
  }
];

export const PCMX_DEVICE_PROFILES: ProfileSelection[] = [
  {
    label: 'Telemetry',
    value: 'can',
    path: 'can',
    icon: 'activity',
    type: PROFILES_TYPES.telemetry,
    component: TelemetryStepComponent,
    selected: true,
    disabled: true,
    profileTypes: ['CAN_DRIVER', 'PF_DRIVER', 'COMPLEX', 'TELEMETRY'],
    profileTypesForActivationCall: ['CAN_DRIVER', 'PF_DRIVER', 'COMPLEX', 'TELEMETRY', 'SYS_DRIVER', 'GPS_DRIVER']
  },
  {
    label: 'Duty',
    value: 'duty',
    path: 'duty',
    icon: 'tool',
    type: PROFILES_TYPES.duty,
    component: DutyTreeStepComponent,
    selected: false,
    disabled: false,
    inactive: false,
    tooltip: 'Available only if Telemetry is selected.',
    profileTypes: ['DUTY'],
    profileTypesForActivationCall: ['DUTY'],
    dependsOn: ['CAN_DRIVER', 'PF_DRIVER', 'COMPLEX', 'TELEMETRY']
  }
];

export const DEVICE_TYPES = {
  CM1X: 'CM1X',
  PCM: 'PCM',
  PCMF: 'PCMF',
  PCMX: 'PCM_X',
  PCMR: 'PCM_RIOT'
};

export const DEVICE_PROFILE_MAP: { [key: string]: ProfileSelection[] } = {
  [DEVICE_TYPES.PCMR]: PCMR_DEVICE_PROFILES,
  [DEVICE_TYPES.PCMX]: PCMX_DEVICE_PROFILES,
  [DEVICE_TYPES.CM1X]: CM1X_DEVICE_PROFILES,
  [DEVICE_TYPES.PCM]: PCM_DEVICE_PROFILES,
  [DEVICE_TYPES.PCMF]: PCM_DEVICE_PROFILES
};

export const FILTER_VALUES = [
  { label: 'Configuration Name', value: 'name' },
  { label: 'VIN', value: 'vins' },
  { label: 'Tech Type', value: 'techTypes' }
];

export const DUTIES = [
  {
    label: 'Profile Settings',
    value: 'profileSettings',
    path: 'profile-settings',
    code: 1
  },
  {
    label: 'Error',
    value: 'ERROR',
    path: 'error',
    code: -1
  },
  {
    label: 'Key ON',
    value: 'KEY_ON',
    path: 'key-on',
    code: 10
  },
  {
    label: 'Idle',
    value: 'IDLE',
    path: 'idle',
    code: 11
  },
  {
    label: 'Long idle',
    value: 'AG_LONG_IDLE',
    path: 'long-idle-threshold-sec',
    code: 12
  },
  {
    label: 'Working',
    value: 'AG_WORKING',
    path: 'ag-working',
    code: 13
  },
  {
    label: 'High workload',
    value: 'AG_HIGH_WORKING',
    path: 'ag-high-working',
    code: 14
  },
  {
    label: 'Moving',
    value: 'MOVING',
    path: 'moving',
    code: 16
  },
  {
    label: 'Moving and working',
    value: 'WORKING_MOVING',
    path: 'working-moving',
    code: 17
  },
  {
    label: 'Moving, working and unloading',
    value: 'MOVING_WORKING_UNLOADING',
    path: 'moving-working-unloading',
    code: 18
  },
  {
    label: 'Unloading & Working',
    value: 'UNLOADING_WORKING',
    path: 'unloading-working',
    code: 19
  },
  {
    label: 'Unloading & Moving',
    value: 'UNLOADING_MOVING',
    path: 'unloading-moving',
    code: 20
  },
  {
    label: 'Unloading',
    value: 'UNLOADING',
    path: 'unloading',
    code: 21
  },
  {
    label: 'Field',
    value: 'FIELD',
    path: 'field',
    code: 22
  },
  {
    label: 'Traveling (Roading)',
    value: 'TRAVELING',
    path: 'traveling',
    code: 15
  },
  {
    label: 'OFF',
    value: 'OFF',
    path: 'off',
    code: 0
  },
  {
    label: 'Engine ON',
    value: 'ENGINE_ON_AG',
    path: 'engine-on-ag',
    code: 23
  }
];

export const DUTY_CODES = {
  AG_HIGH_WORKING: 14,
  AG_WORKING: 13,
  ENGINE_ON_AG: 23,
  FIELD: 22,
  IDLE: 11,
  KEY_ON: 10,
  MOVING: 16,
  MOVING_WORKING_UNLOADING: 18,
  OFF: 0,
  TRAVELING: 15,
  UNLOADING: 21,
  UNLOADING_MOVING: 20,
  UNLOADING_WORKING: 19,
  WORKING_MOVING: 17,
  AG_LONG_IDLE: 12,
  ERROR: -1
};

export const DUTY_CONDITIONS = [
  { label: '>', value: 'gt' },
  { label: '<', value: 'lt' },
  { label: '=', value: 'eq' },
  { label: '≠', value: 'neq' },
  { label: '>=', value: 'gte' },
  { label: '<=', value: 'lte' }
];

export const CONFIGURATION_ADVANCED_FILTERS_DATE_TYPES = [
  { label: 'Last Updated At', value: 'updatedAt' },
  { label: 'Created At', value: 'createdAt' }
];

export const CONFIGURATION_ADVANCED_FILTERS_MODELS: AdvancedFiltersModels = {
  assignmentEntities: (values: string[]) => {
    let model: ApiFilterModel;
    const wildcard: Wildcard | undefined = WILDCARDS.find(item => item.type === 'contains');

    values.forEach((value: string) => {
      model = {
        field: 'techTypes',
        operator: OPERATORS.like,
        values: [wildcard?.value(value)!],
        or: model
      };
    });

    return [model!];
  },
  updatedBy: (values: string) => [
    {
      field: 'updatedByEmail',
      operator: OPERATORS.equals,
      values: [values]
    }
  ],
  dateType: (values: AdvancedFiltersDateTypeModel, field?: string) => {
    const model: ApiFilterModel[] = [];

    Object.entries(values).forEach(([key, value]: [string, Date | null]) => {
      if (value) {
        model.push({
          field: field!,
          operator: key === 'dateFrom' ? OPERATORS.greaterThanOrEqual : OPERATORS.lessThanOrEqual,
          values: [value.toISOString()]
        });
      }
    });

    return model;
  }
};

export const DEFAULT_BUS_ATTRIBUTE_DATA: CanLine = {
  baud: 250,
  isDM1Enabled: false,
  isFREDLine: false,
  faultMode: 'NONE',
  isActive: false
};

export const BUS_ATTRIBUTE_DATA: CanLine[] = [
  {
    ...DEFAULT_BUS_ATTRIBUTE_DATA,
    isDM1Enabled: true,
    isFREDLine: true,
    faultMode: 'NONE',
    isActive: true,
    id: 0
  },
  {
    ...DEFAULT_BUS_ATTRIBUTE_DATA,
    id: 1
  },
  {
    ...DEFAULT_BUS_ATTRIBUTE_DATA,
    id: 2
  },
  {
    ...DEFAULT_BUS_ATTRIBUTE_DATA,
    id: 3
  }
];

export const PROFILE_PARAMETERS_TYPES: ProfileParametersType[] = [
  {
    id: 0,
    type: 'canParameters',
    name: 'CAN',
    value: PARAMETERS_TYPES.can
  },
  {
    id: 1,
    type: 'signalParameters',
    name: 'Super Signal',
    value: PARAMETERS_TYPES.signal
  },
  {
    id: 2,
    type: 'complexParameters',
    name: 'Complex',
    value: PARAMETERS_TYPES.complex
  }
];

export const MH_PROFILE_ALLOWED_DEVICE_TYPES: string[] = [DEVICE_TYPES.PCM, DEVICE_TYPES.PCMF];

export const PRIORITIES = Array.from({ length: 256 }, (_, i) => {
  return { label: i.toString(), value: i };
});

export const METRIC_FUNCTIONS = [
  { label: 'Minimum', value: 'min' },
  { label: 'Maximum', value: 'max' },
  { label: 'Average', value: 'avg' },
  { label: 'Last', value: 'last' },
  { label: 'Sum', value: 'sum' },
  { label: 'None', value: 'none' },
  { label: 'Now', value: 'now' },
  { label: 'On Change', value: 'on_change' }
];

export const METRIC_MODAL_MODE = {
  add: 'add',
  edit: 'edit',
  editSingle: 'editSingle'
};

export const DATA_TYPES = {
  int32: 'Int32',
  float64: 'Float64',
  string: 'String'
};

export const DEFAULT_STATIC_TELEMETRY_DATA = {
  description: 'Text description that explains definition and meaning',
  confidential: false,
  metrics: {
    totalRecords: 0,
    status: 'Not Added',
    data: []
  }
};

export const GPS_GRID_DATA = [
  {
    id: 2,
    displayName: 'Altitude',
    parameterGroup: 'GPS',
    familyCode: 'alt',
    canId: 10,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  },
  {
    id: 3,
    displayName: 'Ground Speed',
    parameterGroup: 'GPS',
    familyCode: 'speed',
    canId: 20,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  },
  {
    id: 4,
    displayName: 'Direction',
    parameterGroup: 'GPS',
    familyCode: 'dir',
    canId: 30,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  },
  {
    id: 5,
    displayName: 'Pdop',
    parameterGroup: 'GPS',
    familyCode: 'pdop',
    canId: 40,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  },
  {
    id: 6,
    displayName: 'Hdop',
    parameterGroup: 'GPS',
    familyCode: 'hdop',
    canId: 50,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  },
  {
    id: 7,
    displayName: 'Vdop',
    parameterGroup: 'GPS',
    familyCode: 'vdop',
    canId: 60,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  },
  {
    id: 8,
    displayName: 'Number of satellites',
    parameterGroup: 'GPS',
    familyCode: 'sat',
    canId: 70,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  },
  {
    id: 9,
    displayName: 'Fix type',
    parameterGroup: 'GPS',
    familyCode: 'fix',
    canId: 80,
    parameterType: PARAMETERS_TYPES.gps,
    ...DEFAULT_STATIC_TELEMETRY_DATA
  }
];

export const TELEMETRY_TYPES: ProfileParametersType[] = [
  {
    id: 0,
    type: 'canParameters',
    name: 'CAN',
    value: PARAMETERS_TYPES.can
  },
  {
    id: 1,
    type: 'signalParameters',
    name: 'Super Signal',
    value: PARAMETERS_TYPES.signal
  },
  {
    id: 2,
    type: 'complexParameters',
    name: 'Complex',
    value: PARAMETERS_TYPES.complex
  },
  {
    id: 3,
    type: 'gps',
    name: 'GPS',
    value: PARAMETERS_TYPES.gps
  }
];

export const PARAMETER_TYPES_DUTY_OPTIONS: InputOption[] = [
  { label: 'CAN Parameter', value: 'can' },
  { label: 'Super Signal Parameter', value: 'signal' },
  { label: 'Complex Parameter', value: 'complex' },
  { label: 'System Parameter', value: 'system' }
];

export const DEVICE_TYPE_DETAILS: InputOption[] = [
  { label: 'CM1X', value: DEVICE_TYPES.CM1X },
  { label: 'PCM - Telematics', value: DEVICE_TYPES.PCM },
  { label: 'PCM - EdgeX', value: DEVICE_TYPES.PCMX },
  { label: 'PCMF', value: DEVICE_TYPES.PCMF },
  { label: 'PCM - RIOT', value: DEVICE_TYPES.PCMR }
];

export const PCMX_ARTIFACTS_LIST: string[] = ['TELEMETRY', 'DUTY'];
export const PCMR_ARTIFACTS_LIST: string[] = ['METRICS', 'DUTY'];
export const CM1X_ARTIFACTS_LIST: string[] = ['CAN', 'DUTY'];
export const PCM_ARTIFACTS_LIST: string[] = ['CAN', 'DUTY', 'MH'];

export const DEVICE_ARTIFACTS_LIST: { [key: string]: string[] } = {
  [DEVICE_TYPES.PCMX]: PCMX_ARTIFACTS_LIST,
  [DEVICE_TYPES.PCMR]: PCMR_ARTIFACTS_LIST,
  [DEVICE_TYPES.CM1X]: CM1X_ARTIFACTS_LIST,
  [DEVICE_TYPES.PCMF]: PCM_ARTIFACTS_LIST,
  [DEVICE_TYPES.PCM]: PCM_ARTIFACTS_LIST
};

export const PROPRIETARY_TYPE: InputOption[] = [
  { label: 'MT', value: 'MT' },
  { label: 'LT', value: 'LT' },
  { label: 'HRV', value: 'HRV' }
];

export const PROPRIETARY_ECU: InputOption[] = [
  { label: 'Req Source: "0x03"', value: '6a67A' },
  { label: 'Req Source: "0x04"', value: '0E42324b6' },
  { label: 'Req Source: "0x05"', value: '8D6' },
  { label: 'Req Source: "0x06"', value: 'F9E1D' }
];

export const PRIORITY = [
  { label: '0', value: 0 },
  { label: '1', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 }
];

export const SHARED_DATA_EVENTS = {
  RELOAD_CAN: 'RELOAD_CAN'
};

export const CONFIGURATION_EVENT_TYPE = {
  added: 'Added',
  deleted: 'Deleted',
  updated: 'Updated',
  removed: 'Removed'
};

export const CONFIGURATION_CHANGE_FIELD = {
  productItems: 'Product Items',
  name: 'Configuration Name',
  description: 'Description',
  faultCatalog: 'Fault Catalog',
  minSoftwareVersion: 'Min Software Version'
};

export const BUTTON_NAVIGATION_ORIGIN = {
  proceed: 'proceed',
  back: 'back',
  edit: 'edit'
};

export const REVISION_STATUS = {
  inactive: 'Inactive',
  active: 'Active',
  incomplete: 'Incomplete',
  pending: 'Pending',
  draft: 'Draft'
};

export const PENDING_REVISION_STATUS = ['Configuration_blocked', 'Validation_completed'];

export const DEFAULT_PARAMETER_LINES_BY_DEVICE: Record<string, number[]> = {
  [DEVICE_TYPES.CM1X]: [0, 1],
  [DEVICE_TYPES.PCM]: [0, 1, 2, 3],
  [DEVICE_TYPES.PCMF]: [0, 1, 2, 3]
};
