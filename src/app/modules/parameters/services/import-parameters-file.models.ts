import { Files } from './parameters.models';
import { Templates } from './parameters-template.models';

export interface ImportParamtersFileResponse {
  validItems: ValidItems;
  validationErrors: ValidationErrors;
}

export interface ValidItems {
  fileName: string;
  items: Array<Items>;
}

export interface ValidationErrors {
  fileName: string;
  errors: Array<ErrorRecords>;
}

export interface Items {
  line: number;
  item: SuccessRecords;
}

export interface ImportParamtersFile {
  fileList: Array<Files>;
  successRecords: Array<SuccessRecords>;
  errorRecords: Array<ErrorRecords>;
}

export interface ErrorRecords {
  line: number;
  message: string;
}

export interface SuccessRecords {
  id: number;
  familyCode: string;
  name?: string;
  startbit?: number;
  bitlen?: number;
  resolution: number;
  offset: number;
  canmsgidmask?: string;
  canmsgid?: string;
  confidential?: boolean;
  deleted?: boolean;
  domain?: string;
  line?: number;
  mhVisible?: boolean;
  parameterType?: string;
  reportType?: string;
  signed?: boolean;
}

export interface ImportParamtersTemplateNameOptions {
  label: string;
  value: Templates;
}

export interface PostImportParameterData {
  templateName: string;
  templateDescription: string;
  selectedCanParameters: Array<SuccessRecords>;
  canParameters: Array<SuccessRecords>;
}
