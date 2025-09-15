import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CatalogDetail, DDICatalogResponse } from './catalog.model';
import { RequestBody } from '@interfaces/api.interface';
import { getRequestBody } from 'src/app/utils/utils';
import { API_VERSION_1, CATALOGS, DDI, IMPORT, PARAMETERS, SIGNALS_SERVICE_BASE_URL } from '@constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class CatalogService {
  constructor(private http: HttpClient) {}

  public getCatalogs(parameters: any): Observable<DDICatalogResponse> {
    const body: RequestBody = getRequestBody(parameters);
    const bodyParams = {
      ...body,
      size: body.limit
    };
    return this.http.post<DDICatalogResponse>(
      `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${DDI}/${DDI}/${PARAMETERS}`,
      bodyParams
    );
  }

  public importDDICatalog(file: File): Observable<CatalogDetail> {
    const formData: FormData = new FormData();

    formData.append('file', file, file.name);

    return this.http.post<CatalogDetail>(
      `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${DDI}/${DDI}/${IMPORT}?file=${file.name}`,
      formData
    );
  }

  public getCatalogStatus(): Observable<CatalogDetail> {
    return this.http.get<CatalogDetail>(`${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${DDI}/${DDI}`);
  }
}
