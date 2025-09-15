import { EngineeredValue, Parameter } from '../../parameters/services/parameters.models';
import {
  Artifact,
  Artifacts,
  CanDriverParametersGroup,
  ComplexDriverParameter,
  ConditionRowValue,
  Duty,
  LinesParameters,
  MetricResponseData,
  PfDriverParametersGroup,
  ProfileSelection
} from '../services/profiles.model';
import { DutyFormData, DutyRowData, RemovedDutyData } from '@interfaces/grid.interface';
import { UpdatedProfilesConfig } from '@interfaces/configurations.interface';
import {
  DATA_TYPES,
  DEVICE_PROFILE_MAP,
  DEVICE_TYPES,
  DUTIES,
  MH_PROFILE_ALLOWED_DEVICE_TYPES,
  TELEMETRY_TYPES
} from '@constants/profiles.constants';
import { PARAMETERS_TYPES, PROFILES_TYPES } from '@constants/general.constants';
import { GridReadyEvent } from 'ag-grid-community';
import { Metric } from '@interfaces/general.interface';
import { toggleOff } from 'src/app/utils/utils';
import { FEATURE_TYPE } from '@constants/feature-toggle';
import { UntypedFormControl } from '@angular/forms';

export const getProfileParameter = (data: Parameter) => {
  const { line, signed, dashboard, engineeredValues, canId, displayUnitCodes, encodedValues, ...parameter } = data;

  const profileParameter = {
    ...parameter,
    isdashboard: dashboard,
    issigned: signed,
    id: canId,
    valueType: parameter.valueType === 'Numeric' ? 'num' : 'text'
  };

  if (encodedValues || displayUnitCodes) {
    const encodedValuesMapped = Object.entries(encodedValues!).map(([key, value]: [string, string]) => ({
      value: Number(key),
      text: value
    }));

    profileParameter.presentation = {
      encodedValues: encodedValuesMapped,
      displayUnitCodes
    };
  }

  if (engineeredValues) {
    profileParameter.translationTable = engineeredValues!.map(({ rawValue, engineeredValue }: EngineeredValue) => ({
      rawValue,
      physValue: engineeredValue
    }));
  }
  return profileParameter;
};

export const getLinesParameters = (parameters: Parameter[]): LinesParameters[] => {
  const lines = parameters.reduce((acc: { [key: string]: Parameter[] }, parameter) => {
    const lineParameter = getProfileParameter(parameter);

    if (acc[parameter.line!]) {
      acc[parameter.line!].push(lineParameter);
    } else {
      acc[parameter.line!] = [lineParameter];
    }

    return acc;
  }, {});

  const resource = [];

  for (let line in lines) {
    resource.push({ line: Number(line), parameters: lines[line] });
  }

  return resource;
};

export const getSortedDuties = (
  data: DutyFormData,
  id: number
): { linkedDuties: RemovedDutyData; duties: DutyFormData } => {
  const linkedDuties: RemovedDutyData = {};
  const duties: DutyFormData = {};

  Object.entries(data).forEach(([dutyType, dutyValue]: [string, DutyRowData[]]) => {
    dutyValue.forEach((duty: DutyRowData, index: number) => {
      if (duty.id === id) {
        linkedDuties[dutyType] = linkedDuties[dutyType]
          ? [...linkedDuties[dutyType], { duty, position: index }]
          : [{ duty, position: index }];
      } else {
        duties[dutyType] = duties[dutyType] ? [...duties[dutyType], duty] : [duty];
      }
    });
  });

  return { linkedDuties, duties };
};

export const setUpdatedProfilesConfig = (
  { can, duty }: { can: Artifacts; duty?: Artifacts },
  editProfiles: string,
  saveAs?: string
): UpdatedProfilesConfig => {
  const config: UpdatedProfilesConfig = {
    updateCan: true,
    updateDuty: false,
    activateCan: false,
    activateArtifactsList: []
  };

  config.updateCan = !(
    ((can.status === 'Active' && duty?.status === 'Draft') || (can.status === 'Draft' && duty?.status === 'Draft')) &&
    editProfiles === 'duty'
  );
  config.updateDuty = Boolean(duty) && editProfiles !== 'can';
  config.activateCan =
    editProfiles === 'duty' && can.status === 'Active' && duty?.status === 'Active' && saveAs === 'Active';

  const activateDuty = editProfiles === 'duty' && duty?.status === 'Active';

  config.activateCan = activateDuty ? false : config.activateCan;

  if (!config.activateCan) {
    config.activateArtifactsList = [PROFILES_TYPES.can];
    if (
      (duty && editProfiles === 'all') ||
      (can.status === 'Active' && duty?.status === 'Active' && editProfiles === 'can')
    ) {
      config.activateArtifactsList = [PROFILES_TYPES.can, PROFILES_TYPES.duty];
    } else if (
      editProfiles === 'duty' &&
      ((can.status === 'Active' && duty?.status === 'Draft') || duty?.status === 'Active')
    ) {
      config.activateArtifactsList = [PROFILES_TYPES.duty];
    }
  } else {
    config.activateArtifactsList = [PROFILES_TYPES.duty];
  }

  return config;
};

export const getDutyFormData = (duties: Duty[]): { [key: string]: ConditionRowValue[] } => {
  return duties.reduce((acc: { [key: string]: ConditionRowValue[] }, duty: Duty) => {
    acc[duty.id] = duty.conditions[0].andConditions;
    return acc;
  }, {});
};

export const updateYesNoPropertyNames = (model: any) => {
  const updatedModel: any = {};

  for (const key in model) {
    if (model.hasOwnProperty(key)) {
      let newKey = key;
      if (key.toLowerCase() === 'yes') {
        newKey = 'Yes';
      } else if (key.toLowerCase() === 'no') {
        newKey = 'No';
      }

      updatedModel[newKey] = typeof model[key] === 'object' ? updateYesNoPropertyNames(model[key]) : model[key];
    }
  }

  return updatedModel;
};

export const getRIOTDutyTreeFormData = (content: any): { [key: string]: any } => {
  let duty: any;
  if (content && Object.keys(content.configs.configurationBody).length > 0) {
    let { conditions, model, priority } = content.configs.configurationBody;
    duty = {
      Conditions: conditions.map((condition: any) => ({
        Name: condition.name,
        Rule: condition.expression
      })),
      Model: updateYesNoPropertyNames(model),
      Priority: priority
    };
  }

  return {
    ...content,
    configs: {
      duty: { ...duty }
    }
  };
};

export const getDutyRequestData = (duties: { [key: string]: ConditionRowValue[] }): Duty[] => {
  const data: Duty[] = [];
  Object.entries(duties).forEach(([id, andConditions]: [string, ConditionRowValue[]]) => {
    if (andConditions.length) {
      data.push({
        id,
        conditions: [
          {
            andConditions
          }
        ]
      });
    }
  });

  return data;
};

export const showCanDutyLink = (duties: { [key: string]: ConditionRowValue[] }, canId: number): boolean =>
  getDutyRequestData(duties).some(duty =>
    duty.conditions.some(condition => condition.andConditions.some(row => row.id === canId))
  );

export const getDutyQueryParams = (duties: { [key: string]: ConditionRowValue[] }, canId: number): string => {
  const dutyKey = Object.entries(duties).find(([, duty]) => duty.find(item => item.id === canId))![0];

  return DUTIES.find(item => item.value === dutyKey)!.path;
};

export const isMhProfileAllowed = (deviceType: string): boolean =>
  MH_PROFILE_ALLOWED_DEVICE_TYPES.some(device => device === deviceType);

export const getDA = (canmsgid: string): string => {
  return parseInt(canmsgid?.slice(2, 4)!, 16) < 240
    ? canmsgid?.slice(4, 6) === 'FF'
      ? '*'
      : canmsgid?.slice(4, 6)
    : '*';
};

export const getRIOTCFCDriverBody = (parameters: Parameter[]): { static: Record<string, string> } => {
  const uniquePSValue = Array.from(new Set(parameters.map(param => param.canmsgid!.substring(6, 8))));
  const uniqueDAValue = Array.from(new Set(parameters.map(param => getDA(param.canmsgid!)).filter(da => da !== '*')));
  const combinedValues = [...uniquePSValue, ...uniqueDAValue];
  const cfcValues = combinedValues.map(char => {
    return { [char]: `0x${char}` };
  });
  const result = Object.assign({}, ...cfcValues);

  return {
    static: result
  };
};

export const getRIOTComplexBody = (formData: any): { params: any[] } => {
  const allParameters = [...(formData?.canParameters || []), ...(formData?.signalParameters || [])];

  const parameters: Parameter[] = formData?.complexParameters || [];

  const parameterDataMap = allParameters.reduce((acc: { [key: number]: Parameter }, param: Parameter) => {
    if (param.canId != null) {
      acc[param.canId] = param;
    }
    return acc;
  }, {});

  const resource = parameters.map((param: Parameter) => {
    const {
      familyCode,
      samplingPeriod,
      offset,
      resolution,
      min,
      max,
      displayName,
      visibility,
      isag,
      confidential,
      unitCode,
      presentation,
      operandA,
      operandB,
      parameterGroup
    } = getProfileParameter(param);

    return {
      name: familyCode,
      Extra: {
        canId: param.canId,
        opAcanId: operandA?.id,
        opBcanId: operandB?.id,
        displayName,
        operandA,
        operandB,
        parameterGroupUi: parameterGroup,
        visibility,
        isag,
        confidential,
        resolution,
        offset,
        min,
        max,
        samplingPeriod,
        unitCode,
        presentation
      },
      op: param.operator!,
      opA: {
        device: parameterDataMap[operandA!.id!].parameterGroup?.replace(/[^a-zA-Z0-9]/g, ''),
        trigger: operandA?.trigger!,
        resource: parameterDataMap[operandA!.id!].familyCode
      },
      opB: {
        device: parameterDataMap[operandB!.id!].parameterGroup?.replace(/[^a-zA-Z0-9]/g, ''),
        trigger: operandB?.trigger!,
        resource: parameterDataMap[operandB!.id!].familyCode
      }
    };
  });

  return {
    params: resource
  };
};

export const getRIOTDriverBody = (
  parameters: Parameter[]
): { devices: CanDriverParametersGroup[] | PfDriverParametersGroup[] } => {
  const groups = parameters.reduce((acc: { [key: string]: any }, param: Parameter) => {
    const {
      issigned,
      id,
      familyCode,
      parameterType,
      samplingPeriod,
      canmsgid,
      datafilter,
      datafiltermask,
      startbit,
      bitlen,
      offset,
      resolution,
      min,
      max,
      intel,
      name,
      displayName,
      reportType,
      visibility,
      userVisible,
      mhVisible,
      isdashboard,
      measurementTypeEditable,
      isag,
      confidential,
      translationTable,
      canmsgidmask,
      inputType,
      enablePGNRequest,
      pgnRequestPeriodMs,
      txPeriodSec,
      unitCode,
      dlc,
      presentation,
      parameter,
      valueType
    } = getProfileParameter(param);

    const grpParamWithoutSpecialChar = param.parameterGroup?.replace(/[^a-zA-Z0-9]/g, '');
    let groupParameter;
    if (parameterType === PARAMETERS_TYPES.can) {
      groupParameter = {
        name: familyCode,
        type: 'Float64',
        sampling: samplingPeriod,
        attributes: {
          msg: {
            bus: 'can' + param.line,
            sa: canmsgid?.slice(6, 8),
            pgn: '0x' + (parseInt(canmsgid?.slice(2, 4)!, 16) < 240 ? canmsgid?.slice(2, 4) : canmsgid?.slice(2, 6)),
            da: getDA(canmsgid!)
          },
          mux: {
            filter: '0x' + datafilter,
            mask: '0x' + datafiltermask
          },
          spn: {
            start: startbit,
            length: bitlen,
            offset: offset,
            factor: resolution,
            min: min,
            max: max,
            little_endian: intel,
            signed: issigned
          }
        },
        Extra: {
          canId: param.canId,
          name,
          displayName,
          reportType,
          visibility,
          userVisible,
          isdashboard,
          mhVisible,
          measurementTypeEditable,
          isag,
          confidential,
          canmsgid,
          canmsgidmask,
          inputType,
          enablePGNRequest,
          pgnRequestPeriodMs,
          txPeriodSec,
          unitCode,
          dlc,
          valueType,
          translationTable: translationTable ? translationTable : [],
          presentation: presentation ? presentation : {},
          parameterGroupUi: param.parameterGroup
        }
      };
    } else {
      groupParameter = {
        name: param.familyCode,
        attributes: {
          uri: param.uri,
          frequency: param.samplingFrequency,
          path: !!param.payloadpath ? param.payloadpath + '.' + param.parameter : param.parameter
        },
        Extra: {
          displayName: displayName,
          canId: id,
          parameterName: name,
          reportType,
          visibility,
          userVisible,
          isag,
          confidential,
          parameter,
          unitCode,
          valueType,
          presentation: presentation ? presentation : {},
          parameterGroupUi: param.parameterGroup
        }
      };
    }

    if (acc[grpParamWithoutSpecialChar!]) {
      acc[grpParamWithoutSpecialChar!].push(groupParameter);
    } else {
      acc[grpParamWithoutSpecialChar!] = [groupParameter];
    }

    return acc;
  }, {});

  const resource = [];

  for (let groupName in groups) {
    resource.push({
      name: groupName,
      resources: groups[groupName]
    });
  }

  return {
    devices: resource
  };
};

//Methods for data mapping (EdgeX)
export const getEdgexDriverBody = (
  parameters: Parameter[]
): { profiles: CanDriverParametersGroup[] | PfDriverParametersGroup[] } => {
  const groups = parameters.reduce((acc: { [key: string]: any }, parameter: Parameter) => {
    let groupParameter;

    if (parameter.parameterType === PARAMETERS_TYPES.can) {
      groupParameter = {
        name: parameter.familyCode,
        type: 'Float64',
        attributes: {
          Id: parameter.canId,
          Max: parameter.max,
          Min: parameter.min,
          Name: parameter.displayName,
          Unit: parameter.unitCode || parameter.unit,
          Factor: parameter.resolution,
          Offset: parameter.offset,
          LenBits: parameter.bitlen,
          CanBusId: parameter.line,
          IsSigned: parameter.signed,
          StartBit: parameter.startbit,
          MessageId: parameter.canmsgid,
          MsgIdMask: parameter.canmsgidmask,
          Datafilter: parameter.datafilter,
          DatafilterMask: parameter.datafiltermask,
          IsLittleEndian: parameter.intel,
          SamplingPeriod: parameter.samplingPeriod,
          MsgDlc: Number(parameter.dlc)
        }
      };
    } else {
      groupParameter = {
        name: parameter.familyCode,
        type: parameter.parameterType === PARAMETERS_TYPES.signal && parameter.type ? parameter.type : DATA_TYPES.int32,
        attributes: {
          Extra: {
            displayName: parameter.displayName,
            canId: parameter.canId,
            unit: parameter.unitCode || parameter.unit
          },
          Uri: parameter.uri,
          Frequency: parameter.samplingFrequency,
          Param: parameter.parameter
        }
      };
    }

    if (acc[parameter.parameterGroup!]) {
      acc[parameter.parameterGroup!].push(groupParameter);
    } else {
      acc[parameter.parameterGroup!] = [groupParameter];
    }

    return acc;
  }, {});

  const resource = [];

  for (let groupName in groups) {
    resource.push({
      name: groupName,
      resources: groups[groupName]
    });
  }

  return {
    profiles: resource
  };
};

export const getEdgexComplexBody = (parameters: Parameter[]): { Params: ComplexDriverParameter[] } => {
  const resource = parameters.map((parameter: Parameter) => ({
    Name: parameter.familyCode,
    Extra: {
      Unit: parameter.unitCode || parameter.unit,
      CanId: parameter.canId as number,
      Factor: parameter.resolution,
      Offset: parameter.offset,
      DisplayName: parameter.displayName
    },
    Op: parameter.operator!,
    OpA: {
      Device: parameter.parameterGroup!,
      Trigger: parameter.operandA?.trigger!,
      Resource: String(parameter.operandA?.id)
    },
    OpB: {
      Device: parameter.parameterGroup!,
      Trigger: parameter.operandB?.trigger!,
      Resource: String(parameter.operandB?.id)
    }
  }));

  return {
    Params: resource
  };
};

export const getMetricsBody = (formData: any, deviceType: string) => {
  const metrics: MetricResponseData[] = [];
  let metricData: any;
  TELEMETRY_TYPES.forEach(({ type }) => {
    formData[type].forEach((parameter: Parameter) => {
      if (parameter.metrics?.totalRecords) {
        parameter.metrics.data.forEach((metric: any) => {
          if (deviceType === DEVICE_TYPES.PCMX) {
            metricData = {
              Name: metric.name,
              Device: parameter.parameterGroup!,
              Window: typeof metric.window === 'number' ? metric.window * 1000 : 1000,
              Function: metric.function ? metric.function : 'last',
              Priority: metric.priority,
              Resource: parameter.familyCode,
              Extra: {
                Category: parameter.parameterGroup!,
                Confidential: parameter.confidential
              }
            };

            if (parameter.encodedValues && Object.keys(parameter.encodedValues).length) {
              metricData.Extra.EncodedValues = Object.entries(parameter.encodedValues).map(
                ([key, val]: [string, string]) => ({
                  Index: Number(key),
                  Value: val
                })
              );
            }
          } else {
            metricData = {
              name: metric.name,
              device: parameter.parameterGroup?.replace(/[^a-zA-Z0-9]/g, ''),
              window: typeof metric.window === 'number' ? metric.window * 1000 : 1000,
              function: metric.function ? metric.function : 'last',
              resource: parameter.familyCode,
              Extra: {
                Category: parameter.parameterGroup,
                linkCanId: metric.device !== 'GPS' ? parameter.canId : null,
                metricName: metric.metricName
              }
            };
          }

          metrics.push(metricData);
        });
      }
    });
  });
  return metrics;
};

export const getEdgexTelemetryBody = (formData: any, deviceType: string) => {
  let metrics: MetricResponseData[] = [];
  let canDriver: any = {};
  let pfDriver: any = {};
  let complex: any = {};

  TELEMETRY_TYPES.forEach(({ type, value }) => {
    switch (value) {
      case PARAMETERS_TYPES.can:
        canDriver = getEdgexDriverBody(formData[type]);
        break;
      case PARAMETERS_TYPES.signal:
        pfDriver = getEdgexDriverBody(formData[type]);
        break;
      case PARAMETERS_TYPES.complex:
        complex = getEdgexComplexBody(formData[type]);
        break;
    }
  });
  metrics = getMetricsBody(formData, deviceType);

  return {
    CAN_DRIVER: {
      body: canDriver.profiles.length
        ? {
            'can-driver': canDriver
          }
        : {},
      totalRecords: canDriver.profiles.length
    },
    PF_DRIVER: {
      body: pfDriver.profiles.length
        ? {
            'pf-driver': pfDriver
          }
        : {},
      totalRecords: pfDriver.profiles.length
    },
    COMPLEX: {
      body: complex.Params.length
        ? {
            complex: complex
          }
        : {},
      totalRecords: complex.Params.length
    },
    TELEMETRY: {
      body: metrics.length
        ? {
            telemetry: {
              Metrics: metrics
            }
          }
        : {},
      totalRecords: metrics.length
    },
    DUTY: {
      body: {
        ...formData.duties?.configs
      }
    }
  };
};

export const updateModelKeys = (model: any) => {
  const updatedModel: any = {};

  for (const key in model) {
    if (model.hasOwnProperty(key)) {
      const newKey = key.toLowerCase();
      updatedModel[newKey] = typeof model[key] === 'object' ? updateModelKeys(model[key]) : model[key];
    }
  }

  return updatedModel;
};

export const getRIOTDutyTreeBody = (formData: any) => {
  let duty: any = {};
  if (formData.duties?.configs && Object.keys(formData.duties?.configs.duty).length > 0) {
    duty = {
      conditions: formData.duties?.configs.duty.Conditions.map((condition: any) => ({
        name: condition.Name,
        expression: condition.Rule
      })),
      model: updateModelKeys(formData.duties?.configs.duty.Model)
    };
  }
  return duty;
};
export const getRIOTTelemetryBody = (formData: any, artifacts: any, deviceType: string) => {
  let metrics: MetricResponseData[] = [];
  let canDriverSPN: any = {};
  let canDriverCFC: any = {};
  let pfDriver: any = {};
  let complex: any = {};
  let duty: any = {};

  TELEMETRY_TYPES.forEach(({ type, value }) => {
    switch (value) {
      case PARAMETERS_TYPES.can:
        canDriverSPN = getRIOTDriverBody(formData[type]);
        canDriverCFC = getRIOTCFCDriverBody(formData[type]);
        break;
      case PARAMETERS_TYPES.signal:
        pfDriver = getRIOTDriverBody(formData[type]);
        break;
      case PARAMETERS_TYPES.complex:
        complex = getRIOTComplexBody(formData);
        break;
    }
  });

  metrics = getMetricsBody(formData, deviceType);
  duty = getRIOTDutyTreeBody(formData);

  return {
    CAN_DRIVER_SPN: {
      body: {
        ...artifacts['can_driver_spn'].content.configs,
        configurationBody: canDriverSPN.devices.length ? canDriverSPN : {}
      },
      totalRecords: canDriverSPN.devices.length
    },
    CAN_DRIVER_CFC: {
      body: {
        ...artifacts['can_driver_cfc'].content.configs,
        configurationBody: canDriverCFC.static ? canDriverCFC : {}
      },
      totalRecords: canDriverCFC.static ? 1 : 0
    },
    PF_DRIVER: {
      body: {
        ...artifacts['pf_driver'].content.configs,
        configurationBody: pfDriver.devices.length ? pfDriver : {}
      },
      totalRecords: pfDriver.devices.length
    },
    COMPLEX: {
      body: {
        ...artifacts['complex'].content.configs,
        configurationBody: complex.params.length ? complex : {}
      },
      totalRecords: complex.params.length
    },
    METRICS: {
      body: {
        ...artifacts['metrics'].content.configs,
        configurationBody: metrics.length
          ? {
              metrics: metrics
            }
          : {}
      },
      totalRecords: metrics.length
    },
    DUTY: {
      body: {
        ...artifacts['duty']?.content.configs,
        configurationBody: { ...duty }
      }
    }
  };
};

export const setColumnWidth = (event: GridReadyEvent, colId: string, width: number): void => {
  const actionColumn = event.columnApi.getColumn(colId);

  actionColumn?.setColDef(
    {
      ...actionColumn?.getColDef(),
      minWidth: width,
      maxWidth: width
    },
    null
  );
  actionColumn?.setActualWidth(width);
};

export const getProfileBasedOnDeviceType = (deviceType: string): ProfileSelection[] => {
  let profiles = DEVICE_PROFILE_MAP[deviceType].filter(profile => toggleOff(FEATURE_TYPE.PROFILES, profile.type));
  return profiles;
};

export const getCanParametersIds = (profile: CanDriverParametersGroup[]): number[] => {
  const ids: number[] = [];

  profile.forEach(group => {
    group.resources.forEach(parameter => ids.push(parameter.attributes.Id ?? parameter.Extra?.canId));
  });

  return ids;
};

export const getSignalParametersIds = (profile: PfDriverParametersGroup[]): number[] => {
  const ids: number[] = [];

  profile.forEach(group => {
    group.resources.forEach(parameter => ids.push(parameter.attributes.Extra?.canId ?? parameter.Extra?.canId));
  });

  return ids;
};

export const getComplexParametersIds = (profile: any[]): number[] => {
  return profile.map(param => param.Extra.CanId ?? param.Extra.canId);
};

export const setMetrics = (parameters: Parameter[], metrics: any[], isRiotDevice: boolean): Parameter[] => {
  let parameterMetric: any[] = [];
  let metricGroups: any[] = [];
  const parametersWithMetric: Parameter[] = parameters.map(param => {
    if (isRiotDevice) {
      parameterMetric = metrics?.filter(m => m.resource === param.familyCode && m.category === param.parameterGroup);
      metricGroups = parameterMetric?.map(metric => {
        const metricData: any = {
          name: metric.name,
          metricName: metric.metricName,
          function: metric.function,
          window: metric.window,
          artifactId: metric.artifactId
        };

        return metricData;
      }, []);
    } else {
      parameterMetric = metrics?.filter(
        m => m.Resource === param.familyCode && m.Extra.Category === param.parameterGroup
      );
      metricGroups = parameterMetric?.map(metric => {
        const metricData: Metric = {
          name: metric.Name,
          function: metric.Function,
          window: metric.Window / 1000,
          priority: metric.Priority
        };

        return metricData;
      }, []);
    }
    param.metrics =
      parameterMetric?.length > 0
        ? {
            totalRecords: parameterMetric.length,
            status: 'Added',
            data: metricGroups
          }
        : {
            totalRecords: 0,
            status: 'Not Added',
            data: []
          };
    return param;
  });

  return parametersWithMetric;
};

export const getDutyConditionValue = (rule: string) => {
  let isNumber = true;

  const acc = rule.split('').reduceRight(
    (res: { value: any; type: string; parameterName: string }, symbol) => {
      if ((!isNaN(Number(symbol)) || symbol === '.') && isNumber) {
        res.value = symbol + res.value;
      } else if (!/[a-zA-Z0-9]/.test(symbol) && isNumber) {
        res.type = symbol + res.type;
      } else {
        isNumber = false;
        res.parameterName = symbol + res.parameterName;
      }
      return res;
    },
    { value: '', type: '', parameterName: '' }
  );

  if (!acc.value || !acc.type) {
    const opMatch = rule.match(/(>=|<=|≠|=|>|<)/);
    if (opMatch) {
      const op = opMatch[0];
      const idx = rule.indexOf(op);
      const lhs = rule.slice(0, idx).trim();
      const rhs = rule.slice(idx + op.length).trim();

      acc.type = op;
      acc.parameterName = lhs;
      acc.value = rhs;
    }
  }

  //clean the acc --> so get correct values here while creating condiitons
  const raw = String(acc.value).trim();

  if (/^(true|false)$/i.test(raw)) {
    acc.value = /^true$/i.test(raw);
  } else if (raw !== '' && !isNaN(Number(raw))) {
    acc.value = Number(raw);
  } else if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    acc.value = raw.slice(1, -1);
  } else {
    acc.value = raw; // plain string or empty
  }

  return acc;
};

export const getConvertedHistValues = (histValuesString: any[]) => {
  return JSON.stringify({
    hist_values:
      histValuesString.map(({ start, end }: any) => ({
        start: Number(start),
        end: Number(end)
      })) || []
  });
};

export const getArtifactId = (artifacts: Artifact[], deviceType: string, type: string): string | undefined => {
  const canType = deviceType === DEVICE_TYPES.PCMR ? 'CAN_DRIVER_SPN' : 'CAN_DRIVER';
  const typeMapping = {
    [PARAMETERS_TYPES.can]: canType,
    [PARAMETERS_TYPES.signal]: 'PF_DRIVER',
    [PARAMETERS_TYPES.complex]: 'COMPLEX',
    [PARAMETERS_TYPES.gps]: 'GPS_DRIVER',
    [PROFILES_TYPES.metrics]: 'METRICS'
  };

  if (![DEVICE_TYPES.PCMX, DEVICE_TYPES.PCMR].includes(deviceType)) {
    type = PROFILES_TYPES.can;
  } else {
    type = typeMapping[type];
  }

  const artifactObj = artifacts?.find((artifact: Artifact) => artifact.type === type);
  return artifactObj?.id;
};

export const updatedLinkedParamId = (canId: number, maxCanId: number, form: any): void => {
  form.value['complexParameters']?.forEach((cParam: any) => {
    if (cParam.operandA?.id === canId) {
      cParam.operandA.id = maxCanId;
    }
    if (cParam.operandB?.id === canId) {
      cParam.operandB.id = maxCanId;
    }
  });
};

export const updateCanIdInDuties = (form: any, items: Parameter[]): void => {
  if (!form?.value?.duties) return;

  Object.entries(form.value.duties as DutyFormData).forEach(([, dutyList]) => {
    dutyList.forEach((duty: DutyRowData) => {
      const matchedItem = items.find(item => item.oldCanId === duty.id);
      if (matchedItem) {
        duty.id = matchedItem.canId!;
      }
    });
  });
};

export const updateDutyConditionRules = (duty: any, oldData: any, newData: any): void => {
  const oldParamData = `${oldData.parameterGroup.replace(/[^a-zA-Z0-9]/g, '')}.${oldData.familyCode}`;
  const newParamData = `${newData.parameterGroup.replace(/[^a-zA-Z0-9]/g, '')}.${newData.familyCode}`;

  if (!duty?.configs?.duty?.Conditions) return;

  duty.configs.duty.Conditions = duty.configs.duty.Conditions.map((condition: any) => {
    if (condition.Rule?.includes(oldParamData)) {
      condition.Rule = condition.Rule.replace(oldParamData, newParamData);
    }
    return condition;
  });
};

export const updateCanIdInDutyTree = (node: any, parameters: Parameter[], duties: UntypedFormControl): void => {
  if (node && !!node.data && !!node.data.id) {
    let match = parameters.find(item => item.oldCanId === node.data.id.canId || item.canId === node.data.id.canId);
    if (match) {
      updateDutyConditionRules(duties, node.data.id, match);
      node.data.id = match;
    }
  }
  // Recursively update children
  if (!!node && node.children && Array.isArray(node.children)) {
    for (let child of node.children) {
      updateCanIdInDutyTree(child, parameters, duties);
    }
  }
};
export const checkIfComplexParamHasCanId = (canId: number, form: any): boolean => {
  return form.value.complexParameters?.some(
    (complexRowItem: { operandA: { id: number }; operandB: { id: number } }) =>
      canId === complexRowItem.operandA.id || canId === complexRowItem.operandB.id
  );
};

export const getComplexParamsWithCanId = (form: any, canId: number, oldCanId?: number): Parameter[] => {
  const filteredValue = form.value.complexParameters?.filter(
    (complexRowItem: { operandA: { id: number }; operandB: { id: number } }) =>
      canId === complexRowItem.operandA.id ||
      canId === complexRowItem.operandB.id ||
      oldCanId === complexRowItem.operandA.id ||
      oldCanId === complexRowItem.operandB.id
  );
  return filteredValue || [];
};
