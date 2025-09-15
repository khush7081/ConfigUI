export interface DDICatalogResponse {
  items: DDICatalog[];
  cursor?: string;
  totalRecords: number;
}

export interface DDICatalog {
  ddEntityNumber: number;
  ddEntityName: string;
  definition: string;
  comment?: string;
  usedByClasses: string;
  unit: string;
  unitName: string;
  bitResolution: number;
  saeSpn?: string;
  canBusRangeMin: number;
  canBusRangeMax: number;
  displayRangeMin: number;
  displayRangeMax: number;
  submitBy: string;
  submitDate: string;
  submitCompany: string;
  revisionNumber: number;
  currentStatus: string;
  statusDate: string;
  statusComments: string;
  attachments?: string;
}

export interface UserDetail {
  firstName: string;
  lastName: string;
  email: string;
}

export interface Statuses {
  blobFileUrl: string;
  statusDate: string;
  importedBy?: UserDetail;
  status: string;
}

export interface CatalogDetail {
  type: string;
  destinationCatalog: string;
  parametersCount: number;
  lastSuccessDate: string;
  lastSuccessImportedBy?: UserDetail;
  lastStatus: Statuses;
}
