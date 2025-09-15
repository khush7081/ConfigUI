import { MenuItem } from '@cnh/design-system/api';

export const CAN_PARAMETER_BREADCRUMBS: MenuItem[] = [
  {
    label: 'Parameters',
    routerLink: '/parameters'
  },
  {
    label: 'CAN Parameters',
    routerLink: '/parameters/can'
  },
  {
    label: 'List of Parameters',
    routerLink: '/parameters/can/list'
  }
];

export const SIGNAL_PARAMETER_BREADCRUMBS: MenuItem[] = [
  {
    label: 'Parameters',
    routerLink: '/parameters'
  },
  {
    label: 'Super Signal Parameters',
    routerLink: '/parameters/signal'
  },
  {
    label: 'List of Parameters',
    routerLink: '/parameters/signal/list'
  }
];

export const CREATE_CONFIGURATION: MenuItem[] = [
  {
    label: 'Configurations',
    routerLink: '/configurations'
  }
];

export const PROFILES_SETUP: MenuItem[] = [
  {
    label: 'Configurations',
    routerLink: '/configurations'
  },
  {
    label: 'Create Configuration',
    routerLink: '/configurations/create'
  }
];

export const CAN_TEMPLATE_BREADCRUMBS: MenuItem[] = [
  {
    label: 'Parameters',
    routerLink: '/parameters'
  },
  {
    label: 'CAN Parameters',
    routerLink: '/parameters/can'
  },
  {
    label: 'Templates',
    routerLink: '/parameters/can/templates'
  }
];

export const SIGNAL_TEMPLATE_BREADCRUMBS: MenuItem[] = [
  {
    label: 'Parameters',
    routerLink: '/parameters'
  },
  {
    label: 'Super Signal Parameters',
    routerLink: '/parameters/signal'
  },
  {
    label: 'Templates',
    routerLink: '/parameters/signal/templates'
  }
];
