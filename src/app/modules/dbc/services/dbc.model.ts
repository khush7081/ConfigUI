export interface ImportDBCBody {
  file: File;
  techType: string;
}

export interface DBCTechTypesResponse {
  items: DBCTechTypes[];
  cursor?: string;
  totalRecords: number;
}

export interface DBCTechTypes {
  id: number;
  destinationCatalog: number;
  parametersCount?: number;
  lastSuccessDate?: string;
  lastSuccessImportedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  lastStatus?: DBCTechTypeStatus;
}

export interface DBCTechTypeStatus {
  blobFileUrl: string;
  statusDate: string;
  importedBy: {
    email: string;
    firstName: string;
    lastName: string;
  };
  status: string;
}

export interface DBCTechTypeParameters {
  signalName: string;
  line: number;
  messageIdHex29Bits: string;
  messageIdMask: string;
  dataFilter: string;
  dataFilterMask: string;
  samplingPeriod: number;
  startBit: number;
  signalSize: number;
  byteOrder: number;
  resolution?: number;
  offset?: number;
  minimum: number;
  maximum: number;
  valueTable?: string;
  rawUnit: string;
}

export interface DBCTechTypeParametersResponse {
  items: DBCTechTypeParameters[];
  cursor?: string;
  totalRecords: number;
}
