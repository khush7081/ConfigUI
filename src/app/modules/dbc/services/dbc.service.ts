import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DBCTechTypeParametersResponse, DBCTechTypesResponse, ImportDBCBody } from './dbc.model';
import { RequestBody } from '@interfaces/api.interface';
import { getRequestBody } from 'src/app/utils/utils';
import {
  SIGNALS_SERVICE_BASE_URL,
  API_VERSION_1,
  CATALOGS,
  CATALOGS_DBC,
  PARAMETERS,
  IMPORT
} from '@constants/api.constants';
import { CatalogDetail } from '../../catalog/services/catalog.model';
import { OPERATORS } from '@constants/filters.constants';
import { DBC_CATALOG } from '@constants/general.constants';

@Injectable({
  providedIn: 'root'
})
export class DBCService {
  constructor(private http: HttpClient) {}

  public getDbcTechTypes(parameters: any): Observable<DBCTechTypesResponse> {
    const body: RequestBody = getRequestBody(parameters);

    body.filters.push({ field: 'type', operator: OPERATORS.equals, values: [DBC_CATALOG.dbc] });

    return this.http.post<DBCTechTypesResponse>(`${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}`, body);
  }

  public importDBC(body: ImportDBCBody): Observable<CatalogDetail> {
    const fileName: string = body.file.name;
    const formData: FormData = new FormData();
    formData.append('file', body.file, fileName);
    return this.http.post<CatalogDetail>(
      `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${CATALOGS_DBC}/${body.techType}/${IMPORT}?file=${fileName}`,
      formData
    );
  }

  public getCanParameterForTechType(parameters: any): Observable<DBCTechTypeParametersResponse> {
    const body: RequestBody = getRequestBody(parameters);
    const bodyParams = {
      ...body,
      size: body.limit
    };
    return this.http.post<DBCTechTypeParametersResponse>(
      `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${CATALOGS_DBC}/${parameters.serviceParam}/${PARAMETERS}`,
      bodyParams
    );
  }

  public getDBCStatus(techType: string): Observable<CatalogDetail> {
    return this.http.get<CatalogDetail>(
      `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${CATALOGS_DBC}/${techType}`
    );
  }
}
