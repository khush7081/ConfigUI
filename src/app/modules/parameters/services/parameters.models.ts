export interface ParametersResponse {
  items: Parameter[];
  cursor?: string;
  totalRecords: number;
}

export interface Parameter {
  complexIo?: boolean;
  oldCanId?: number | null;
  histValues?: string;
  value?: number;
  condition?: string;
  artifactId?: string;
  id?: number | null;
  canId?: number | null;
  domain?: string;
  profile?: string;
  confidential: boolean;
  signed?: boolean;
  issigned?: boolean;
  isAverage?: boolean;
  isFloat?: boolean;
  isStandardSignal?: boolean;
  deleted?: boolean;
  dmVisible?: boolean;
  activated?: boolean;
  active?: boolean;
  platform?: string;
  initialValue?: string;
  offset: number;
  resolution: number;
  valueType?: string;
  type?: string;
  parameterType?: string;
  familyCode: string;
  reportType: string;
  unit: string;
  unitCode: string;
  encodedValues?: MultipleValues | MultipleValuesMapped[];
  displayUnitCodes?: MultipleValues | MultipleValuesMapped[];
  engineeredValues?: EngineeredValue[] | null;
  translationTable?: TranslationTable[] | null;
  visibility: string;
  mhVisible?: boolean;
  min: number;
  max: number;
  minSamples?: number;
  maxSamples?: number;
  samplingPeriod: number;
  displayName: string;
  userVisible?: boolean;
  valid?: boolean;
  line?: number;
  isag?: boolean;
  dashboard?: boolean;
  isdashboard?: boolean;
  parameterGroup?: string;
  measurementTypeEditable?: boolean;
  dlc?: number;
  canmsgidmask?: string;
  canmsgid?: string;
  datafilter?: string;
  datafiltermask?: string;
  startbit?: number;
  bitlen?: number;
  intel?: boolean;
  enablePGNRequest?: boolean;
  pgnRequestPeriodMs?: number;
  txPeriodSec?: number;
  uri?: string;
  payloadpath?: string;
  parameter: string;
  samplingFrequency: number;
  name?: string;
  inputType?: string;
  operandA?: Operand;
  operandB?: Operand;
  operator?: string;
  presentation?: {
    encodedValues?: EncodedValues[];
    displayUnitCodes?: MultipleValues | MultipleValuesMapped[];
  };
  metrics?: any;
  templateId?: string;
  isEdited?: boolean;
  version?: number;
}

export interface EncodedValues {
  text: string;
  value: number;
}

export interface Operand {
  id: number;
  name: string;
  trigger: boolean;
}

export interface EngineeredValue {
  rawValue: number;
  engineeredValue: number;
}

export interface HistValue {
  start: number;
  end: number;
}

export interface TranslationTable {
  rawValue: number;
  physValue: number;
}

export interface MultipleValues {
  [key: string]: string;
}

export interface MultipleValuesMapped {
  label: string;
  value: string;
}

export interface ParameterFieldsMapped {
  encodedValues: MultipleValuesMapped[];
  displayUnitCodes: MultipleValuesMapped[];
}

export interface Files {
  name: string;
  size: number;
}
