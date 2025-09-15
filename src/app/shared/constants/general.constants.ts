import { MenuItem } from '@cnh/design-system/api';
import { ParametersTabs, ProductTypeTabs } from '@interfaces/tabs.interface';
import { ParametersTypes, DBCatalogTypes, ProductItemTypes } from '@interfaces/general.interface';
import { environment } from '../../../environments/environment';

export const isProductionEnvironment = environment.production;

export const DBC_DDI_PAGES: MenuItem[] = [
  {
    label: 'DBC Parameters',
    routerLink: ['/dbc']
  },
  {
    label: 'DDIs Catalog',
    routerLink: ['/catalog']
  }
];

export const HEADER_NAV_LINKS: MenuItem[] = [
  {
    label: 'Parameters',
    routerLink: ['/parameters']
  },
  {
    label: 'Configurations',
    routerLink: ['/configurations']
  },
  ...(isProductionEnvironment ? [] : DBC_DDI_PAGES)
];

export const PARAMETERS_TYPES: ParametersTypes = {
  can: 'CAN',
  signal: 'SIGNAL',
  complex: 'COMPLEX',
  gps: 'GPS',
  system: 'SYSTEM'
};

export const PARAMETERS_TABS: ParametersTabs[] = [
  {
    header: 'CAN Parameters',
    value: PARAMETERS_TYPES.can,
    path: 'can'
  },
  {
    header: 'Super Signal Parameters',
    value: PARAMETERS_TYPES.signal,
    path: 'signal'
  }
];

export const PROFILE_CREATION_TABS: ParametersTabs[] = [
  {
    header: 'CAN Parameters',
    value: PARAMETERS_TYPES.can,
    path: 'can'
  },
  {
    header: 'Super Signal Parameters',
    value: PARAMETERS_TYPES.signal,
    path: 'signal'
  },
  {
    header: 'Complex Parameters',
    value: PARAMETERS_TYPES.complex,
    path: 'complex'
  },
  {
    header: 'BUS Attributes',
    path: 'bus'
  }
];

export const PARAMETERS_SUBTABS: ParametersTabs[] = [
  { header: 'List of Parameters', path: 'list' },
  { header: 'Templates', path: 'templates' }
];

export const PROFILES_TYPES = {
  can: 'CAN',
  duty: 'DUTY',
  mh: 'MH',
  telemetry: 'TELEMETRY',
  faults: 'FAULTS',
  gateway: 'GATEWAY',
  metrics: 'METRICS'
};

export const DBC_CATALOG: DBCatalogTypes = {
  dbc: 'DBC'
};

export const FILE_ERROR_STATE = {
  size: {
    main: 'The uploaded file exceeds the maximum file size.',
    subText: 'Maximum file size is 10 MB.'
  },
  type: {
    main: 'Wrong file format was uploaded.',
    subText: 'You can upload file in {0} format only.'
  },
  multiply: {
    main: 'Attempt to upload multiple files.',
    subText: 'You can upload only one file.'
  }
};

export const PROFILE_TELEMETRY_CREATION_TABS: ParametersTabs[] = [
  {
    header: 'CAN Parameters',
    value: PARAMETERS_TYPES.can,
    path: 'can'
  },
  {
    header: 'Super Signal Parameters',
    value: PARAMETERS_TYPES.signal,
    path: 'signal'
  },
  {
    header: 'Complex Parameters',
    value: PARAMETERS_TYPES.complex,
    path: 'complex'
  },
  {
    header: 'GPS',
    value: PARAMETERS_TYPES.gps,
    path: 'gps'
  },
  {
    header: 'System Parameters',
    value: PARAMETERS_TYPES.system,
    path: 'system'
  }
];

export enum ParameterType {
  'CAN',
  'SIGNAL',
  'COMPLEX',
  'GPS',
  'SYSTEM'
}

export const PRODUCT_ITEM_TYPES: ProductItemTypes = {
  techType: 'TECH_TYPE',
  vin: 'VIN'
};

export const PRODUCT_ITEMS_TABS: ProductTypeTabs[] = [
  {
    header: 'Tech Types',
    value: PRODUCT_ITEM_TYPES.techType,
    path: 'techtype',
    supportedDeviceTypes: ['CM1X', 'PCM', 'PCMF']
  },
  {
    header: 'VIN Numbers',
    value: PRODUCT_ITEM_TYPES.vin,
    path: 'vin',
    supportedDeviceTypes: ['PCM_X', 'PCM_RIOT']
  }
];

export const ASSIGNMENT_ACTION_MODE = {
  create: 'create',
  edit: 'edit',
  view: 'view'
};

export enum ShowOptions {
  'GRID',
  'CARD',
  'ALL'
}

export const DomainType = {
  ag: 'AG',
  ce: 'CE'
};

export const DATA_SOURCE = {
  UI: 'UI'
};
