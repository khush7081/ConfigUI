import { ProductType } from '@interfaces/general.interface';
import { Parameter } from '../../parameters/services/parameters.models';
import { CnhIconName } from '@cnh/design-system/icons';

export interface CanLine {
  [key: string]: string | number | boolean;
}

export interface ConditionRowValue {
  id: number;
  source: string;
  condition: string;
  value: number;
}

export interface DutyCondition {
  andConditions: ConditionRowValue[];
}

export interface Duty {
  id: string;
  conditions: DutyCondition[];
}

export interface AssignmentEntity {
  name: string;
  type: string;
  liveStreamMode?: boolean;
}

export interface AssignmentEntitiesResponse {
  assignmentEntities: ProductType[];
  totalAssignmentEntities?: number;
  configurationId?: string;
}

export interface Configuration {
  id: string;
  name: string;
  description: string;
  deviceType: string;
  isDefault: boolean;
  isUniversal?: boolean;
  domain: string;
  version: number;
  activatedAt: string;
  lastArtifactActivatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  createdBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  updatedAt: string;
  updatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  faultCatalog: string;
  assignmentEntities: ProductType[];
  profiles: string[]; // All profile names unique
  revisions?: Revision[];
  minSoftwareVersion: string;
  assignmentEntitiesCount: number;
}

export interface ConfigurationBody {
  name?: string;
  description?: string;
  deviceType?: string;
  faultCatalog?: string;
  domain?: string;
  isUniversal?: boolean;
  assignmentEntities?: AssignmentEntity[];
  [key: string]: string | undefined | unknown;
  profiles?: string[];
}

export interface Revision {
  artifacts: Artifact[];
  comment: string;
  createdAt: string;
  createdBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  lastArtifactActivatedAt: string;
  lastArtifactActivatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  updatedAt: string;
  updatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  version: number;
}

export type ArtifactStatus = 'Active' | 'Inactive' | 'Draft' | 'Empty' | 'Incomplete' | 'Pending';

export interface Artifact {
  id: string;
  type: string;
  hash: string;
  location: string;
  status: ArtifactStatus;
  lastActivatedAt: string;
  profileId: number;
  lastActivatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  wasModifiedContent: boolean;
  isEmpty: boolean;
}

export interface RevisionBody {
  isVisibleOnUI?: boolean;
  comment?: string;
}

export interface LinesParameters {
  line: number;
  parameters: Parameter[];
}

export interface Artifacts {
  hash: string;
  type: string;
  status: string;
  content: {
    schema_version: string;
    profileName: string;
    tag: string;
    description: string;
    faultCatalog: string;
    isUniversal: boolean;
    revision: string;
    models: string[];
    defaultStatus?: string;
    longIdleThresholdSec?: number;
    canParameters: {
      lines: LinesParameters[];
      signalParameters: Parameter[];
    };
    canLines: CanLine[];
    duties?: Duty[];
    configs: any;
    properties?: any;
  };
  activatedAt: string;
  activatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  createdBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  updatedAt: string;
  updatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
}

export interface ArtifactsBody {
  hash?: string;
  type?: string;
  content: {
    schema_version: string;
    profileName: string;
    tag: string;
    description: string;
    faultCatalog: string;
    minSoftwareVersion?: string;
    isUniversal?: boolean;
    revision?: string;
    models: string[];
    defaultStatus?: string;
    longIdleThresholdSec?: number;
    canParameters?: {
      lines: LinesParameters[];
      signalParameters: Parameter[];
      complexParameters: Parameter[];
    };
    canLines?: CanLine[];
    duties?: Duty[];
  };
}

export interface MHAritfactBody {
  hash?: string;
  type?: string;
  content: {
    schema_version: string;
    profileName: string;
    tag: string;
    description: string;
    faultCatalog: string;
    isUniversal?: boolean;
    revision?: string;
    models: string[];
    defaultStatus?: string;
    longIdleThresholdSec?: number;
    canParameters?: {
      lines: LinesParameters[];
    };
    signalParameters: Parameter[];
    canLines?: CanLine[];
    duties?: Duty[];
  };
}

export interface PcmxArtifactBody {
  hash?: string;
  type?: string;
  content: {
    configs: any;
    properties: any;
  };
}

export interface ActivateArtifactsBody {
  configurationId: string;
  version: number | string | undefined;
  artifactTypes: string[];
  isConfigUpdate?: boolean;
  removalAssignmentEntities?: AssignmentEntity[];
  assignmentEntities?: AssignmentEntity[];
}

export interface ProfilesResponse {
  configurations: Configuration[];
  items: Configuration[];
  totalRecords: number;
}

export interface RevisionResponse {
  items: Revision[];
  totalRecords: number;
}

export interface GeneralConfiguration {
  configuration: Configuration;
  revision: Revision;
  artifacts: {
    [key: string]: Artifacts;
  };
}

export interface ProfileVersions {
  [key: string]: {
    items: Revision[];
    page: number;
    totalRecords: number;
    successCallback: (param: any) => void;
  };
}

export interface ProfileSelection {
  label: string;
  value: string;
  path: string;
  type: string;
  component: any;
  selected: boolean;
  disabled: boolean;
  inactive?: boolean;
  icon?: CnhIconName;
  tooltip?: string;
  profileTypes?: string[];
  dependsOn?: string[];
  profileTypesForActivationCall?: string[];
}

export interface SearchAssignmentEntitiesResponse {
  items: SearchAssignmentEntities[];
  totalRecords: number;
  page: number;
  limit: number;
}

export interface SearchAssignmentEntities {
  id: string;
  name: string;
}

export interface AssignmentResponse {
  assignmentId: string;
}

export interface CanDriverResource {
  name: string;
  type: string;
  attributes: {
    CanBusId: number;
    Datafilter: string;
    DatafilterMask: string;
    Factor: number;
    Id: number;
    IsLittleEndian: boolean;
    IsSigned: boolean;
    LenBits: number;
    Max: number;
    MessageId: string;
    Min: number;
    MsgIdMask: string;
    MsgDlc: number;
    Name: string;
    Offset: number;
    SamplingPeriod: number;
    StartBit: number;
    Unit: string;
  };
  Extra?: {
    canId: number;
  };
}

export interface CanDriverParametersGroup {
  name: string;
  resources: CanDriverResource[];
}

export interface PfDriverResource {
  name: string;
  type: string;
  attributes: {
    Extra: {
      canId: number;
      displayName: string;
      unit: string;
    };
    Frequency: number;
    Param: string;
    Uri: string;
  };
  Extra?: {
    canId: number;
  };
}

export interface PfDriverParametersGroup {
  name: string;
  resources: PfDriverResource[];
}

export interface ComplexDriverParameter {
  Extra: {
    CanId: number;
    DisplayName: string;
    Factor: number;
    Offset: number;
  };
  Name: string;
  Op: string;
  OpA: {
    Device: string;
    Resource: string;
    Trigger: boolean;
  };
  OpB: {
    Device: string;
    Resource: string;
    Trigger: boolean;
  };
}

export interface MetricResponseData {
  Id?: number;
  Device: string;
  Function: string;
  Name: string;
  Priority: number;
  Resource: string;
  Window: number;
  ParameterDisplayName?: string;
  Extra: {
    Category: string;
    Confidential: boolean;
    EncodedValues?: Array<{
      Index: number;
      Value: string;
    }>;
  };
}

export interface DutyConditionData {
  Name: string;
  Rule: string;
}

export interface DutyModelTreeItem {
  Yes: number | DutyModelTreeItem;
  No: number | DutyModelTreeItem;
}

export interface Dm1 {
  enabled: boolean;
}

export interface Ecu {
  req_source: string;
}

export interface Protocol {
  type: string;
  ecu: Ecu[] | null;
}

export interface BusConfig {
  id: number;
  dm1: Dm1;
  protocol?: Protocol;
}

export interface DiagDriver {
  bus_config: BusConfig[];
}

export interface ImportAssignmentEntitiesFileResponse {
  validItems: Array<Items>;
  validationErrors: Array<ErrorRecords>;
}

export interface Items {
  line: number;
  name: string;
  livestreamMode?: boolean;
  type: string;
}

export interface ErrorRecords {
  line: number;
  message: string;
}

export interface ConfigDuplicateNameResponse {
  isConfigNameDuplicate: boolean;
  suggestions: string[];
}

export interface SoftwareTypeResponse {
  name: string;
  description: string;
  active?: boolean;
}

export interface BlankArtifactRequest {
  configurationId: string;
  version: number;
  artifactTypes: string[];
}

export interface BlankArtifact extends Artifact {
  content: {};
  createdAt: string;
  createdBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  updatedAt: string;
  updatedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
}

export interface BlankArtifacts {
  items: BlankArtifact[];
  version: string;
}

export interface ConfigurationHistory {
  items: ConfigurationHistoryItem[];
  pages: number;
  totalRecords: number;
}

export interface ConfigurationHistoryItem {
  changeUpdatedAt: string;
  changedBy: {
    firstName: string;
    lastName: string;
    email: string;
  };
  changeType: string;
  field: string;
  change: string;
}
