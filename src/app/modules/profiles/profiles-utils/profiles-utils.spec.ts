import {
  getDutyFormData,
  getDutyRequestData,
  getLinesParameters,
  getSortedDuties,
  setUpdatedProfilesConfig,
  isMhProfileAllowed,
  setColumnWidth,
  getEdgexTelemetryBody,
  getCanParametersIds,
  updateYesNoPropertyNames,
  getRIOTDutyTreeFormData,
  getRIOTCFCDriverBody,
  getRIOTDriverBody,
  updateModelKeys,
  getRIOTDutyTreeBody,
  getSignalParametersIds,
  getComplexParametersIds,
  getRIOTTelemetryBody,
  setMetrics
} from './profiles-utils';
import { DutyFormData } from '@interfaces/grid.interface';
import { Parameter } from '../../parameters/services/parameters.models';
import createSpy = jasmine.createSpy;
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { CanDriverParametersGroup, PfDriverParametersGroup } from '../services/profiles.model';

describe('profiles-utils.ts', () => {
  const gridParams = {
    successCallback: createSpy(),
    api: {
      setRowData: createSpy(),
      refreshServerSide: createSpy(),
      sizeColumnsToFit: createSpy()
    },
    columnApi: {
      getColumn: createSpy().and.returnValue({
        setColDef: createSpy(),
        setActualWidth: createSpy(),
        getColDef: createSpy()
      })
    },
    node: {
      detailGridInfo: {
        api: { getStatusPanel: createSpy().and.returnValue({ hideShowMore: createSpy(), hide: createSpy() }) }
      }
    },
    data: {
      id: '123',
      version: 1
    }
  };

  it('getLinesParameters method', () => {
    const lines = getLinesParameters([
      {
        line: 1,
        id: 1,
        canId: 2,
        dashboard: true,
        signed: true,
        encodedValues: { 1: 'test' },
        displayUnitCodes: {},
        engineeredValues: [
          {
            rawValue: 12,
            engineeredValue: 12
          }
        ],
        valueType: 'Numeric'
      }
    ] as any);
    expect(lines[0].parameters).toEqual([
      {
        id: 2,
        isdashboard: true,
        issigned: true,
        presentation: {
          encodedValues: [
            {
              text: 'test',
              value: 1
            }
          ],
          displayUnitCodes: {}
        },
        translationTable: [
          {
            rawValue: 12,
            physValue: 12
          }
        ],
        valueType: 'num'
      }
    ] as Parameter[]);
  });

  it('getSortedDuties should sort duties', () => {
    const data = {
      KEY_ON: [
        {
          condition: 'gte',
          value: 123,
          source: 'can',
          id: 24358
        },
        {
          condition: 'gte',
          value: 678,
          source: 'can',
          id: 24359
        }
      ]
    } as DutyFormData;

    expect(getSortedDuties(data, 24359).linkedDuties).toEqual({
      KEY_ON: [
        {
          duty: {
            condition: 'gte',
            value: 678,
            source: 'can',
            id: 24359
          },
          position: 1
        }
      ] as any
    });

    expect(getSortedDuties(data, 99999).duties).toEqual({
      KEY_ON: [
        {
          condition: 'gte',
          value: 123,
          source: 'can',
          id: 24358
        },
        {
          condition: 'gte',
          value: 678,
          source: 'can',
          id: 24359
        }
      ]
    });
  });
  describe('setUpdatedProfilesConfig method', () => {
    it('should return list of artifacts if CAN profile is Active and Duty profile is Draft', () => {
      const config = setUpdatedProfilesConfig({ can: { status: 'Active' }, duty: { status: 'Draft' } } as any, 'duty');
      expect(config.activateArtifactsList).toEqual(['DUTY']);
    });

    it('should return list of artifacts if CAN profile is Active and Duty profile is Active', () => {
      const config = setUpdatedProfilesConfig({ can: { status: 'Active' }, duty: { status: 'Active' } } as any, 'can');
      expect(config.activateArtifactsList).toEqual(['CAN', 'DUTY']);
    });

    it('should return list of artifacts if CAN profile is Active and Duty profile is Active and edit duty profile', () => {
      const config = setUpdatedProfilesConfig({ can: { status: 'Active' }, duty: { status: 'Active' } } as any, 'duty');
      expect(config.activateArtifactsList).toEqual(['DUTY']);
    });
  });

  it('getDutyFormData method should return form data', () => {
    const formData = getDutyFormData([
      {
        id: 'KEY_ON',
        conditions: [
          {
            andConditions: [
              {
                id: 1,
                source: 'can',
                condition: 'gt',
                value: 1
              }
            ]
          }
        ]
      }
    ]);
    expect(formData).toEqual({
      KEY_ON: [
        {
          id: 1,
          source: 'can',
          condition: 'gt',
          value: 1
        }
      ]
    });
  });

  it('getDutyRequestData method should return duties', () => {
    const duties = getDutyRequestData({
      KEY_ON: [
        {
          id: 1,
          source: 'can',
          condition: 'gt',
          value: 1
        }
      ]
    });
    expect(duties).toEqual([
      {
        id: 'KEY_ON',
        conditions: [
          {
            andConditions: [
              {
                id: 1,
                source: 'can',
                condition: 'gt',
                value: 1
              }
            ]
          }
        ]
      }
    ]);
  });

  it('isMhProfileAllowed method should return true', () => {
    const mhProfileAllowed = isMhProfileAllowed(DEVICE_TYPES.PCM || DEVICE_TYPES.PCMF);
    expect(mhProfileAllowed).toEqual(true);
  });

  it('isMhProfileAllowed method should return false', () => {
    const mhProfileAllowed = isMhProfileAllowed(DEVICE_TYPES.CM1X);
    expect(mhProfileAllowed).toEqual(false);
  });

  it('should update set column width', () => {
    setColumnWidth(gridParams as any, 'actions', 96);
    expect(gridParams.columnApi.getColumn).toHaveBeenCalled();
  });

  it('should get Can Params ids', () => {
    const profile = [
      {
        name: 'TEST',
        resources: [
          {
            name: 'Test Name',
            type: 'Test Type',
            attributes: {},
            Extra: {
              canId: 2
            }
          }
        ]
      }
    ];
    const ids = getCanParametersIds(profile as CanDriverParametersGroup[]);
    expect(ids).toEqual([2]);
  });
  it('should get signal parameters ids', () => {
    const profile: PfDriverParametersGroup[] = [
      {
        name: 'TEST',
        resources: [
          {
            name: 'Test Name',
            type: 'Test Type',
            attributes: {
              Extra: {
                canId: 1,
                displayName: '',
                unit: ''
              },
              Frequency: 0,
              Param: '',
              Uri: ''
            }
          }
        ]
      }
    ];

    const ids = getSignalParametersIds(profile);

    expect(ids).toEqual([1]);
  });

  it('should return an array of CanIds', () => {
    const profile: any[] = [
      {
        Extra: {
          CanId: 1
        }
      },
      {
        Extra: {
          canId: 2
        }
      }
    ];

    const result = getComplexParametersIds(profile);
    expect(result).toEqual([1, 2]);
  });
  it('should get getTelemetryBody', () => {
    const formData = {
      complexParameters: [],
      signalParameters: [],
      systemParameters: [],
      gps: [],
      duties: { configs: {} },
      canParameters: [
        {
          canId: 1,
          confidential: true,
          signed: false,
          offset: 4,
          resolution: 8,
          parameterType: 'CAN',
          familyCode: 'TEST_CODE',
          unit: 'test',
          unitCode: 'test',
          min: 0,
          max: 8,
          samplingPeriod: 1000,
          displayName: 'test param',
          line: 0,
          parameterGroup: 'Hidden',
          dlc: 8,
          canmsgidmask: '000FFFFF',
          canmsgid: '000FFFFF',
          datafilter: '000FFF',
          datafiltermask: '000FFF',
          startbit: 0,
          bitlen: 8,
          intel: false,
          name: 'test',
          encodedValues: {},
          metrics: {
            data: [
              {
                function: 'last',
                parameterType: 'CAN',
                priority: 1,
                window: 1
              }
            ],
            totalRecords: 1
          }
        }
      ]
    };
    const data = getEdgexTelemetryBody(formData, 'PCM_X');
    expect(data).toBeTruthy();
  });
});

describe('updateYesNoPropertyNames', () => {
  it('should update yes/no property names to title case', () => {
    const model = {
      yes: true,
      no: false,
      otherProperty: 'value',
      nestedObject: {
        yes: true,
        no: false,
        anotherProperty: 'anotherValue'
      }
    };

    const updatedModel = updateYesNoPropertyNames(model);

    expect(updatedModel).toEqual({
      Yes: true,
      No: false,
      otherProperty: 'value',
      nestedObject: {
        Yes: true,
        No: false,
        anotherProperty: 'anotherValue'
      }
    });
  });

  it('should not update non-yes/no property names', () => {
    const model = {
      foo: 'bar',
      baz: 'qux'
    };

    const updatedModel = updateYesNoPropertyNames(model);

    expect(updatedModel).toEqual(model);
  });

  it('should recursively update nested objects', () => {
    const model = {
      nestedObject: {
        yes: true,
        no: false,
        nestedNestedObject: {
          yes: true,
          no: false
        }
      }
    };

    const updatedModel = updateYesNoPropertyNames(model);

    expect(updatedModel).toEqual({
      nestedObject: {
        Yes: true,
        No: false,
        nestedNestedObject: {
          Yes: true,
          No: false
        }
      }
    });
  });
});

describe('getRIOTTelemetryBody', () => {
  const mockArtifacts = {
    can_driver_spn: { content: { configs: {} } },
    can_driver_cfc: { content: { configs: {} } },
    pf_driver: { content: { configs: {} } },
    complex: { content: { configs: {} } },
    metrics: { content: { configs: {} } },
    duty: { content: { configs: {} } }
  };

  it('should return telemetry body with valid CAN parameters', () => {
    const formData = {
      complexParameters: [],
      signalParameters: [],
      systemParameters: [],
      gps: [],
      duty: { configs: {} },
      canParameters: [
        {
          canId: 1,
          canmsgidmask: '00000000',
          canmsgid: 'AA0FFFAA',
          confidential: false,
          displayName: 'test',
          dlc: 0,
          enablePGNRequest: false,
          inputType: 'RAW_FREQUENCY',
          isag: true,
          dashboard: true,
          measurementTypeEditable: false,
          mhVisible: false,
          name: 'name',
          pgnRequestPeriodMs: 0,
          presentation: {},
          reportType: 'Count',
          translationTable: {},
          txPeriodSec: 0,
          unitCode: '%',
          userVisible: true,
          valueType: 'text',
          visibility: 'ALWAYS',
          parameterType: 'CAN',
          familyCode: 'TEST_CODE',
          samplingPeriod: 1000,
          line: 0,
          startbit: 0,
          bitlen: 8,
          min: 0,
          intel: false,
          signed: false,
          offset: 4,
          max: 8,
          datafiltermask: '000FFF',
          datafilter: '000FFF',
          resolution: 8,
          parameterGroup: 'Hidden'
        }
      ]
    };

    const mockCanDriverSPN = {
      devices: [
        {
          name: 'Hidden',
          resources: [
            {
              name: 'TEST_CODE',
              type: 'Float64',
              sampling: 1000,
              attributes: Object({
                msg: Object({ bus: 'can0', sa: 'AA', pgn: '0x0F', da: '*' }),
                mux: Object({ filter: '0x000FFF', mask: '0x000FFF' }),
                spn: Object({
                  start: 0,
                  length: 8,
                  offset: 4,
                  factor: 8,
                  min: 0,
                  max: 8,
                  little_endian: false,
                  signed: false
                })
              }),
              Extra: {
                canId: 1,
                canmsgid: 'AA0FFFAA',
                canmsgidmask: '00000000',
                confidential: false,
                displayName: 'test',
                dlc: 0,
                enablePGNRequest: false,
                inputType: 'RAW_FREQUENCY',
                isag: true,
                isdashboard: true,
                measurementTypeEditable: false,
                mhVisible: false,
                name: 'name',
                pgnRequestPeriodMs: 0,
                presentation: {},
                reportType: 'Count',
                translationTable: {},
                txPeriodSec: 0,
                unitCode: '%',
                userVisible: true,
                valueType: 'text',
                visibility: 'ALWAYS',
                parameterGroupUi: 'Hidden'
              }
            }
          ]
        }
      ]
    };
    const result = getRIOTTelemetryBody(formData, mockArtifacts, 'PCM_RIOT');

    expect(result.CAN_DRIVER_SPN.totalRecords).toBe(1);
    expect(result.CAN_DRIVER_SPN.body.configurationBody).toEqual(mockCanDriverSPN);
  });

  it('should return telemetry body with valid signal parameters', () => {
    const formData = {
      signalParameters: [
        {
          confidential: true,
          parameter: 'param',
          unitCode: 'test',
          valueType: 'text',
          presentation: {},
          isag: true,
          userVisible: true,
          name: 'test',
          reportType: 'max',
          visibility: 'ALWAYS',
          displayName: 'test param',
          canId: 1,
          samplingFrequency: 1,
          familyCode: 'SIG_CODE',
          parameterGroup: 'Visible',
          payloadpath: 'test',
          uri: 'http://test',
          parameterType: 'SIGNAL'
        }
      ],
      complexParameters: [],
      systemParameters: [],
      gps: [],
      duty: { configs: {} },
      canParameters: [
        {
          canId: 1,
          confidential: true,
          signed: false,
          offset: 4,
          resolution: 8,
          parameterType: 'CAN',
          familyCode: 'TEST_CODE',
          unit: 'test',
          unitCode: 'test',
          min: 0,
          max: 8,
          samplingPeriod: 1000,
          displayName: 'test param',
          line: 0,
          parameterGroup: 'Hidden',
          dlc: 8,
          canmsgidmask: '000FFFFF',
          canmsgid: '000FFFFF',
          datafilter: '000FFF',
          datafiltermask: '000FFF',
          startbit: 0,
          bitlen: 8,
          reportType: 'max',
          visibility: 'ALWAYS',
          intel: false,
          name: 'test',
          encodedValues: {},
          samplingFrequency: 1,
          parameter: 'CAN',
          metrics: { data: [{ function: 'last', priority: 1, window: 1000 }], totalRecords: 1 }
        }
      ]
    };

    const mockPfDriver = {
      devices: [
        {
          name: 'Visible',
          resources: [
            {
              name: 'SIG_CODE',
              attributes: Object({ uri: 'http://test', frequency: 1, path: 'test.param' }),
              Extra: Object({
                displayName: 'test param',
                canId: 1,
                parameterName: 'test',
                reportType: 'max',
                visibility: 'ALWAYS',
                userVisible: true,
                isag: true,
                confidential: true,
                parameter: 'param',
                unitCode: 'test',
                valueType: 'text',
                presentation: {},
                parameterGroupUi: 'Visible'
              })
            }
          ]
        }
      ]
    };

    const result = getRIOTTelemetryBody(formData, mockArtifacts, 'PCM_RIOT');

    expect(result.PF_DRIVER.totalRecords).toBe(1);
    expect(result.PF_DRIVER.body.configurationBody).toEqual(mockPfDriver);
  });

  it('should return telemetry body with valid complex parameters', () => {
    const formData = {
      complexParameters: [
        {
          displayName: 'k',
          familyCode: 'SEED_ROW_5_ACTUAL_SEED_RELEASE_INDEX_SRI',
          canId: 1839875,
          operandA: {
            id: 1838629,
            name: 'checkmax',
            trigger: false
          },
          operandB: {
            id: 1839874,
            name: 'Signal',
            trigger: true
          },
          operator: '+',
          parameterType: 'COMPLEX',
          parameterGroup: 'Application',
          visibility: 'ALWAYS',
          userVisible: false,
          isag: false,
          confidential: false,
          resolution: 0,
          offset: 0,
          min: 0,
          max: 0,
          valueType: 'Numeric',
          samplingPeriod: 1000,
          unitCode: null,
          encodedValues: {},
          displayUnitCodes: {},
          reportType: 'none',
          domain: 'AG',
          profile: 'CP',
          artifactId: '21747507-4848-4dc3-b9bd-2a08bd1e91bc'
        }
      ],
      signalParameters: [
        {
          canId: 1838629,
          familyCode: 'CHECKMAX_CODE',
          parameterGroup: 'Application',
          trigger: false
        },
        {
          canId: 1839874,
          familyCode: 'SIGNAL_CODE',
          parameterGroup: 'Application',
          trigger: true
        }
      ],
      systemParameters: [],
      gps: [],
      duty: { configs: {} },
      canParameters: [
        {
          canId: 1,
          confidential: true,
          signed: false,
          offset: 4,
          resolution: 8,
          parameterType: 'CAN',
          familyCode: 'TEST_CODE',
          unit: 'test',
          unitCode: 'test',
          min: 0,
          max: 8,
          samplingPeriod: 1000,
          displayName: 'test param',
          line: 0,
          parameterGroup: 'Hidden',
          dlc: 8,
          canmsgidmask: '000FFFFF',
          canmsgid: '000FFFFF',
          datafilter: '000FFF',
          datafiltermask: '000FFF',
          startbit: 0,
          bitlen: 8,
          reportType: 'max',
          visibility: 'ALWAYS',
          intel: false,
          name: 'test',
          encodedValues: {},
          samplingFrequency: 1,
          parameter: 'CAN',
          metrics: { data: [{ function: 'last', priority: 1, window: 1000 }], totalRecords: 1 }
        }
      ]
    };

    const mockComplex = {
      params: [
        {
          name: 'SEED_ROW_5_ACTUAL_SEED_RELEASE_INDEX_SRI',
          Extra: {
            canId: 1839875,
            confidential: false,
            displayName: 'k',
            isag: false,
            max: 0,
            min: 0,
            offset: 0,
            opAcanId: 1838629,
            opBcanId: 1839874,
            operandA: { id: 1838629, name: 'checkmax', trigger: false },
            operandB: { id: 1839874, name: 'Signal', trigger: true },
            parameterGroupUi: 'Application',
            presentation: { encodedValues: [], displayUnitCodes: {} },
            resolution: 0,
            samplingPeriod: 1000,
            unitCode: null,
            visibility: 'ALWAYS'
          },
          op: '+',
          opA: {
            device: 'Application',
            trigger: false,
            resource: 'CHECKMAX_CODE'
          },
          opB: {
            device: 'Application',
            trigger: true,
            resource: 'SIGNAL_CODE'
          }
        }
      ]
    };

    const result = getRIOTTelemetryBody(formData, mockArtifacts, 'PCM_RIOT');

    expect(result.COMPLEX.totalRecords).toBe(1);
    expect(result.COMPLEX.body.configurationBody).toEqual(mockComplex);
  });
});

describe('getRIOTDutyTreeFormData', () => {
  it('should return the formatted duty data when content is provided', () => {
    const content = {
      configs: {
        configurationBody: {
          conditions: [
            { name: 'Condition1', expression: 'expression1' },
            { name: 'Condition2', expression: 'expression2' }
          ],
          model: {
            yes: true,
            no: false,
            otherProperty: 'value'
          },
          priority: 1
        }
      }
    };

    const expectedOutput = {
      ...content,
      configs: {
        duty: {
          Conditions: [
            { Name: 'Condition1', Rule: 'expression1' },
            { Name: 'Condition2', Rule: 'expression2' }
          ],
          Model: {
            Yes: true,
            No: false,
            otherProperty: 'value'
          },
          Priority: 1
        }
      }
    };

    const result = getRIOTDutyTreeFormData(content);
    expect(result).toEqual(expectedOutput);
  });

  it('should return the original content when configurationBody is empty', () => {
    const content = {
      configs: {
        configurationBody: {}
      }
    };

    const expectedOutput = {
      ...content,
      configs: {
        duty: {}
      }
    };

    const result = getRIOTDutyTreeFormData(content);
    expect(result).toEqual(expectedOutput);
  });

  it('should return the original content when no content is provided', () => {
    const content = null;

    const expectedOutput = {
      configs: {
        duty: {}
      }
    };

    const result = getRIOTDutyTreeFormData(content);
    expect(result).toEqual(expectedOutput);
  });
  it('should return an empty object if no parameters are provided', () => {
    const parameters: Parameter[] = [];

    const expectedResult = {
      static: {}
    };

    const result = getRIOTCFCDriverBody(parameters);
    expect(result).toEqual(expectedResult);
  });
  it('should return an empty object if no parameters are provided', () => {
    const parameters: Parameter[] = [];

    const expectedOutput = {
      devices: []
    };

    const result = getRIOTDriverBody(parameters);
    expect(result).toEqual(expectedOutput);
  });
  it('should update key names to lowercase', () => {
    const model = {
      Key1: 'Value1',
      Key2: 123,
      NestedObject: {
        Key3: 'Value2',
        Key4: '456'
      }
    };

    const expectedOutput = {
      key1: 'Value1',
      key2: 123,
      nestedobject: {
        key3: 'Value2',
        key4: '456'
      }
    };

    const result = updateModelKeys(model);
    expect(result).toEqual(expectedOutput);
  });

  it('should return an empty object when formData is empty', () => {
    const formData = {};

    const expectedOutput = {};

    const result = getRIOTDutyTreeBody(formData);
    expect(result).toEqual(expectedOutput);
  });
  it('should return an empty object when no duty config is provided', () => {
    const formData = {
      duties: {
        configs: {
          duty: {}
        }
      }
    };

    const expectedOutput = {};

    const result = getRIOTDutyTreeBody(formData);
    expect(result).toEqual(expectedOutput);
  });
});

describe('setMetrics', () => {
  const parameters = [
    { familyCode: 'FC1', parameterGroup: 'Group1', metrics: {} } as Parameter,
    { familyCode: 'FC2', parameterGroup: 'Group2', metrics: {} } as Parameter
  ];

  const metrics = [
    {
      resource: 'FC1',
      category: 'Group1',
      name: 'Metric1',
      metricName: 'M1',
      function: 'avg',
      window: 10,
      artifactId: '123'
    },
    {
      resource: 'FC2',
      category: 'Group2',
      name: 'Metric2',
      metricName: 'M2',
      function: 'sum',
      window: 20,
      artifactId: '456'
    }
  ];

  it('should set metrics for RIOT device', () => {
    const result = setMetrics(parameters, metrics, true);

    expect(result[0].metrics.totalRecords).toBe(1);
    expect(result[0].metrics.data[0]).toEqual({
      name: 'Metric1',
      metricName: 'M1',
      function: 'avg',
      window: 10,
      artifactId: '123'
    });

    expect(result[1].metrics.totalRecords).toBe(1);
    expect(result[1].metrics.data[0]).toEqual({
      name: 'Metric2',
      metricName: 'M2',
      function: 'sum',
      window: 20,
      artifactId: '456'
    });
  });

  it('should set metrics for non-RIOT device', () => {
    const nonRiotMetrics = [
      { Resource: 'FC1', Extra: { Category: 'Group1' }, Name: 'Metric1', Function: 'max', Window: 15000, Priority: 2 },
      { Resource: 'FC2', Extra: { Category: 'Group2' }, Name: 'Metric2', Function: 'min', Window: 30000, Priority: 3 }
    ];

    const result = setMetrics(parameters, nonRiotMetrics, false);

    expect(result[0].metrics.totalRecords).toBe(1);
    expect(result[0].metrics.data[0]).toEqual({ name: 'Metric1', function: 'max', window: 15, priority: 2 });

    expect(result[1].metrics.totalRecords).toBe(1);
    expect(result[1].metrics.data[0]).toEqual({ name: 'Metric2', function: 'min', window: 30, priority: 3 });
  });

  it('should handle missing metrics gracefully', () => {
    const result = setMetrics(parameters, [], true);

    expect(result[0].metrics.totalRecords).toBe(0);
    expect(result[1].metrics.totalRecords).toBe(0);
  });
});
