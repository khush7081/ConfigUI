export const FEATURE_TYPE = {
  PROFILES: 'PROFILES',
  PARAMETERS: 'PARAMETERS',
  PROFILETYPES: 'PROFILETYPES'
};

export const FEATURES: { [key: string]: { [key: string]: boolean } } = {
  PROFILES: {
    TELEMETRY: false,
    DUTY: false
  },
  PARAMETERS: {
    CAN: false,
    SIGNAL: false,
    COMPLEX: false,
    SYSTEM: true,
    GPS: false
  },
  PROFILETYPES: {
    CAN_DRIVER_SPN: false,
    CAN_DRIVER_CFC: false,
    METRICS: false,
    CAN_DRIVER: false,
    PF_DRIVER: false,
    COMPLEX: false,
    GPS_DRIVER: false,
    SYS_DRIVER: false,
    TELEMETRY: false
  },
  PRODUCTTYPES: {
    IMPORT: false
  }
};
