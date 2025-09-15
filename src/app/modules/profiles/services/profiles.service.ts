import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  API_VERSION_1,
  ARTIFACTS,
  ASSIGNMENT,
  CAS_SERVICE_BASE_URL,
  COMPOSED,
  CONFIG_UI_BASE_URL,
  CONFIGURATIONS,
  DEVICE_TYPES,
  REVISIONS,
  CONFIGURATIONS_SEARCH,
  LAST_UPDATED_BY_USER,
  FAULT_CATALOGS,
  ASSIGNMENT_ENTITIES,
  ASSIGNMENT_ENTITIES_SEARCH,
  ASSIGNMENT_ENTITIES_UPLOAD_FILE,
  SEARCHED_PRODUCT_ITEMS,
  SEARCHED_PRODUCT_ITEMS_CONFLICTS,
  GENERATE_EMPTY_ARTIFACT,
  CONFIGURATION_AUDIT_HISTORY,
  PROFILE_UPLOAD_FILE
} from '@constants/api.constants';
import { RequestBody } from '@interfaces/api.interface';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { getConfigRequestBody, getRequestBody, saveBlob } from '../../../utils/utils';
import {
  ActivateArtifactsBody,
  Artifacts,
  ArtifactsBody,
  ConfigurationBody,
  Configuration,
  ProfilesResponse,
  Revision,
  RevisionBody,
  RevisionResponse,
  SearchAssignmentEntitiesResponse,
  AssignmentEntitiesResponse,
  AssignmentResponse,
  PcmxArtifactBody,
  ImportAssignmentEntitiesFileResponse,
  ConfigDuplicateNameResponse,
  SoftwareTypeResponse,
  BlankArtifacts,
  BlankArtifactRequest,
  ConfigurationHistory,
  MHAritfactBody
} from './profiles.model';
import { UserDetail } from '../../catalog/services/catalog.model';
import { ApiFilterModel } from '@interfaces/filters.interface';
import { Parameter } from '../../parameters/services/parameters.models';

@Injectable({
  providedIn: 'root'
})
export class ProfilesService {
  constructor(private http: HttpClient) {}

  public createConfiguration(body: ConfigurationBody): Observable<Configuration> {
    return this.http.post<Configuration>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}`, body);
  }

  public updateConfiguration(id: string, body: ConfigurationBody): Observable<Configuration> {
    return this.http.put<Configuration>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}`, body);
  }

  public updateRevision(id: string, version: number, body: RevisionBody): Observable<Revision> {
    return this.http.put<Revision>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}/${REVISIONS}/${version}`,
      body
    );
  }

  public getRevisionById(id: string, version: string): Observable<Revision> {
    return this.http.get<Revision>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}/${REVISIONS}/${version}`
    );
  }

  public getArtifacts(id: string, version: number, type: string): Observable<Artifacts> {
    return this.http.get<Artifacts>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}/${REVISIONS}/${version}/${ARTIFACTS}/${type}`
    );
  }

  public updateArtifacts(
    id: string,
    version: number,
    type: string,
    body: ArtifactsBody | PcmxArtifactBody | MHAritfactBody
  ): Observable<Artifacts> {
    return this.http.put<Artifacts>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}/${REVISIONS}/${version}/${ARTIFACTS}/${type}`,
      body
    );
  }

  public downloadArtifactFile(
    configId: number | string,
    revisionVersion: string | number,
    type: string,
    fileName: string,
    extension: 'csv' | 'json' | 'xlsx' | 'zip' | string,
    mimeType: string,
    responseType: 'text' | 'blob' | 'json',
    isAllJson?: boolean
  ): void {
    let url = `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${configId}/${REVISIONS}/${revisionVersion}/${ARTIFACTS}/`;
    if (isAllJson) {
      url += `ALL.json`;
    } else {
      url += `${type}.${extension}`;
    }

    this.http.get(url, { responseType: responseType as any }).subscribe(data => {
      let blobData: Blob | string;
      if (responseType === 'text') {
        blobData = new Blob([typeof data === 'string' ? data : new TextDecoder().decode(data as ArrayBuffer)], {
          type: mimeType
        });
      } else if (responseType === 'blob') {
        blobData = new Blob([data as ArrayBuffer], { type: mimeType });
      } else if (responseType === 'json') {
        blobData = JSON.stringify(data, null, 2);
      } else {
        blobData = data as any;
      }
      saveBlob(blobData, mimeType, fileName + (extension !== 'zip' ? `.${extension}` : ''));
    });
  }

  public activateArtifacts(body: ActivateArtifactsBody): Observable<AssignmentResponse> {
    return this.http.post<AssignmentResponse>(`${CAS_SERVICE_BASE_URL}/${API_VERSION_1}/${ASSIGNMENT}`, body);
  }

  public getConfigurationById(id: string): Observable<Configuration> {
    return this.http.get<Configuration>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}`);
  }

  public getConfigurations(parameters: any): Observable<ProfilesResponse> {
    const body: any = getConfigRequestBody(parameters);

    if (parameters.serviceParam?.length) {
      const isFirstPage = body.page === 0;
      parameters.serviceParam = isFirstPage
        ? parameters.serviceParam
        : parameters.serviceParam.filter((f: any) => f.field !== 'id');

      if (parameters.serviceParam.some((f: any) => f.field === 'id') && isFirstPage) {
        body.isVisibleOnTop = true;
      }

      body.filters = [...body.filters, ...parameters.serviceParam];
    }

    if (!body.sort.length) {
      body.sort = [{ field: 'updatedAt', direction: 'desc' }];
    }

    body.sort = body.sort.map((sort: { field: string; direction: string }) =>
      sort.field === 'updatedBy' ? { ...sort, field: 'updatedByEmail' } : sort
    );

    body.filters = body.filters.map((filter: ApiFilterModel) =>
      filter.field === 'updatedBy' ? { ...filter, field: 'updatedByEmail' } : filter
    );

    return this.http
      .post<ProfilesResponse>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${COMPOSED}/${CONFIGURATIONS_SEARCH}`, body)
      .pipe(
        map((resp: ProfilesResponse) => {
          return {
            ...resp,
            items: resp.configurations
          };
        })
      );
  }

  public getConfigurationRevisions(id: string, page: number = 0, size: number = 10): Observable<RevisionResponse> {
    return this.http.get<RevisionResponse>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}/${REVISIONS}?sortBy=createdAt&orderBy=desc`,
      {
        params: new HttpParams({ fromObject: { page, size } })
      }
    );
  }

  public getAssignmentEntities(id: string): Observable<AssignmentEntitiesResponse> {
    return this.http.get<AssignmentEntitiesResponse>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${ASSIGNMENT_ENTITIES}`,
      {
        params: new HttpParams({ fromObject: { configurationId: id } })
      }
    );
  }

  public getSearchAssignmentEntities(types: RequestBody): Observable<SearchAssignmentEntitiesResponse> {
    return this.http.post<SearchAssignmentEntitiesResponse>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${ASSIGNMENT_ENTITIES_SEARCH}`,
      types
    );
  }

  public getDeviceTypes(): Observable<SoftwareTypeResponse[]> {
    return this.http.get<SoftwareTypeResponse[]>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${DEVICE_TYPES}`);
  }

  public getLastUpdateByUser(): Observable<UserDetail[]> {
    return this.http.get<UserDetail[]>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${LAST_UPDATED_BY_USER}`);
  }

  public getFaultCatalogs(): Observable<string[]> {
    return this.http.get<string[]>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${FAULT_CATALOGS}`);
  }

  public postAssignmentEntitiesFile(
    files: File[],
    deviceType: string,
    type: string,
    configurationId: string
  ): Observable<ImportAssignmentEntitiesFileResponse> {
    let file = files[0];
    let formData: FormData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<ImportAssignmentEntitiesFileResponse>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${ASSIGNMENT_ENTITIES_UPLOAD_FILE}?file=${file.name}`,
      formData,
      {
        params: new HttpParams({
          fromObject: { deviceType, type, configurationId: configurationId ? configurationId : '' }
        })
      }
    );
  }

  public getDuplicateConfigName(name: string): Observable<ConfigDuplicateNameResponse> {
    return this.http.get<ConfigDuplicateNameResponse>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}?name=${name}`
    );
  }

  public getSearchedProductItems(
    productItems: string[],
    type: string,
    deviceType: string,
    configId?: string[]
  ): Observable<any> {
    return this.http.post<any>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${SEARCHED_PRODUCT_ITEMS}?`,
      { items: productItems, configurationId: configId ? configId : [] },
      {
        params: new HttpParams({ fromObject: { deviceType, type } })
      }
    );
  }

  public getSearchedProductItemsConflicts(
    productItems: string[],
    type: string,
    deviceType: string,
    conflictType: string,
    configId?: string[]
  ): Observable<any> {
    return this.http.post<any>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${SEARCHED_PRODUCT_ITEMS_CONFLICTS}?`,
      { items: productItems, configurationId: configId ? configId : [] },
      {
        params: new HttpParams({ fromObject: { deviceType, type, conflictType } })
      }
    );
  }

  public generateEmptyArtifacts(artifactRequest: BlankArtifactRequest): Observable<BlankArtifacts> {
    return this.http.post<BlankArtifacts>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${artifactRequest.configurationId}/${REVISIONS}/${artifactRequest.version}/${GENERATE_EMPTY_ARTIFACT}`,
      { artifactTypes: artifactRequest.artifactTypes }
    );
  }

  public deleteArtifact(configurationId: string, version: number, artifactType: string): Observable<string> {
    return this.http.delete<string>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${configurationId}/${REVISIONS}/${version}/${ARTIFACTS}/${artifactType}`
    );
  }

  public deleteConfiguration(configId: string): Observable<void> {
    return this.http.delete<void>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${configId}`);
  }

  public deleteProfileVersion(configId: string, version: number): Observable<void> {
    return this.http.delete<void>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${configId}/${REVISIONS}/${version}`
    );
  }

  public getConfigurationHistory(parameters: any): Observable<ConfigurationHistory> {
    const body: RequestBody = getRequestBody(parameters);

    return this.http.get<ConfigurationHistory>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${parameters.serviceParam}/${CONFIGURATION_AUDIT_HISTORY}?page=${body.page}&size=${body.limit}`
    );
  }

  public postConfigurationProfileFile(files: FormData): Observable<any> {
    let url = `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${PROFILE_UPLOAD_FILE}`;
    return this.http.post<any>(url, files);
  }

  public createNewRevision(id: string, version: number, isVisibleOnUI: boolean): Observable<Revision> {
    return this.http.post<Revision>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}/${REVISIONS}`, {
      version: version,
      isVisibleOnUI: isVisibleOnUI
    });
  }

  public dulplicateProfile(id: string, name: string, version: number): Observable<Configuration> {
    return this.http.post<Configuration>(
      `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${id}?name=${name}&version=${version}`,
      {}
    );
  }

  public getConfigsForUpload(deviceType: string): Observable<any[]> {
    return this.http
      .get<any>(
        `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/names?deviceType=${deviceType}&size=1000&page=0`
      )
      .pipe(map((resp: any) => resp.items));
  }

  public bulkCreateConfiguration(uploadData: {
    parameterList: Parameter[];
    configurationIdList: string[];
  }): Observable<any> {
    return this.http.post<any>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/bulkCreate`, uploadData);
  }

  public getBulkCreateLog(): Observable<any[]> {
    return this.http
      .get<any>(`${CONFIG_UI_BASE_URL}/${API_VERSION_1}/bulkCreateLogs?size=1000&page=0`)
      .pipe(map((resp: any) => resp.items));
  }
}
