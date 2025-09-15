export interface ArtifactCommonData {
  schema_version: string;
  profileName: string;
  tag: string;
  faultCatalog: string;
  description: string;
  revision: string;
  isUniversal: boolean;
  minSoftwareVersion: string;
  models: string[];
}

export interface UpdateArtifactsParams {
  configurationId: string;
  version: number;
  artifactContent: ArtifactCommonData;
  updateCan: boolean;
  updateDuty: boolean;
  activateCan: boolean;
}

export interface UpdatedProfilesConfig {
  updateCan: boolean;
  updateDuty: boolean;
  activateCan: boolean;
  activateArtifactsList: string[];
}
