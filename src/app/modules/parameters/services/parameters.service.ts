import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  API_VERSION_2,
  CAN_PARAMETERS,
  PARAMETERS_IMPORT,
  CAN_PARAMETERS_SEARCH,
  CAN_SERVICE_BASE_URL,
  TEMPLATE,
  CAN_TEMPLATES,
  CAN_TEMPLATES_SEARCH,
  FAMILY_CODES,
  FILTER_VALUES,
  GENERATE,
  PARAMS,
  BULK,
  RIOT_METRIC,
  CAN_METRIC_SEARCH,
  BULK_UPLOAD
} from '@constants/api.constants';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { getRequestBody } from '../../../utils/utils';
import { Parameter, ParametersResponse } from './parameters.models';
import { Observable } from 'rxjs';
import { OPERATORS } from '@constants/filters.constants';
import { Grid, RequestBody } from '@interfaces/api.interface';
import { ParameterTemplate, ParameterTemplateMappingRequest, Templates } from './parameters-template.models';
import { ImportParamtersFileResponse } from './import-parameters-file.models';
import { RiotMetric } from '@interfaces/general.interface';

@Injectable({
  providedIn: 'root'
})
export class ParametersService {
  constructor(private http: HttpClient) {}

  public getCanParameterTemplates(parameters: any): Observable<ParametersResponse> {
    const body: RequestBody = getRequestBody(parameters);

    body.sort.push({ field: 'updatedAt', direction: 'desc' });
    body.filters.push(
      { field: 'parameterType', operator: OPERATORS.equals, values: [PARAMETERS_TYPES.can] },
      { field: 'deleted', operator: OPERATORS.equals, values: ['false'] }
    );

    if (parameters.serviceParam) {
      body.filters = [...body.filters, parameters.serviceParam];
    }

    return this.http.post<ParametersResponse>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES_SEARCH}`, body);
  }

  public getSignalParameterTemplates(parameters: any): Observable<ParametersResponse> {
    const body: RequestBody = getRequestBody(parameters);

    body.sort.push({ field: 'updatedAt', direction: 'desc' });
    body.filters.push(
      { field: 'parameterType', operator: OPERATORS.equals, values: [PARAMETERS_TYPES.signal] },
      { field: 'deleted', operator: OPERATORS.equals, values: ['false'] }
    );

    return this.http.post<ParametersResponse>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES_SEARCH}`, body);
  }

  public getParameterTemplateById(id: number): Observable<Parameter> {
    return this.http.get<Parameter>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${id}`);
  }

  public getParameters(params: any): Observable<ParametersResponse> {
    const body: RequestBody = getRequestBody(params);
    return this.http.post<ParametersResponse>(
      `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS_SEARCH}`,
      body
    );
  }

  public getMetrics(params: any): Observable<ParametersResponse> {
    const body: RequestBody = getRequestBody(params);
    return this.http.post<ParametersResponse>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_METRIC_SEARCH}`, body);
  }

  public getParameterById(id: number): Observable<Parameter> {
    return this.http.get<Parameter>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS}/${id}`);
  }

  public createParameter(parameter: Parameter): Observable<Parameter> {
    return this.http.post<Parameter>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS}`, parameter);
  }

  public updateParameter(canId: number, parameter: Parameter): Observable<Parameter> {
    return this.http.put<Parameter>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS}/${canId}`, parameter);
  }

  public createCanParameterTemplates(parameters: Parameter[]): Observable<Parameter[]> {
    return this.http.post<Parameter[]>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}`, parameters);
  }

  public updateCanParameterTemplates(id: number, parameters: Parameter): Observable<Parameter> {
    return this.http.put<Parameter>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${id}`, parameters);
  }

  public generateParameters(templateIds: number[]): Observable<{ parameters: Parameter[] }> {
    return this.http.post<{ parameters: Parameter[] }>(
      `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS}/${GENERATE}`,
      { templateIds }
    );
  }

  public generateParametersBulk(items: Parameter[], deviceType: string): Observable<{ items: Parameter[] }> {
    return this.http.post<{ items: Parameter[] }>(
      `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS}/${BULK}?deviceType=${deviceType}`,
      { items }
    );
  }

  public getFilterValues(parameterType: string, fieldName: string): Observable<string[]> {
    return this.http.get<string[]>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS}/${FILTER_VALUES}`, {
      params: new HttpParams({ fromObject: { parameterType, fieldName } })
    });
  }

  public getTemplateFilterValues(fieldName: string): Observable<string[]> {
    return this.http.get<string[]>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${FILTER_VALUES}`, {
      params: new HttpParams({ fromObject: { fieldName } })
    });
  }

  public getFamilyCodes(): Observable<string[]> {
    return this.http.get<string[]>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${FAMILY_CODES}`);
  }

  public getCanTemplateParameters(parameters: any): Observable<Grid<ParameterTemplate>> {
    const body: RequestBody = getRequestBody(parameters);

    body.sort.push({ field: 'updatedAt', direction: 'desc' });
    body.filters.push({ field: 'type', operator: OPERATORS.equals, values: [PARAMETERS_TYPES.can] });

    return this.http.post<Grid<ParameterTemplate>>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/search`, body);
  }

  public getSignalTemplateParameters(parameters: any): Observable<Grid<ParameterTemplate>> {
    const body: RequestBody = getRequestBody(parameters);

    body.sort.push({ field: 'updatedAt', direction: 'desc' });
    body.filters.push({ field: 'type', operator: OPERATORS.equals, values: [PARAMETERS_TYPES.signal] });

    return this.http.post<Grid<ParameterTemplate>>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/search`, body);
  }

  public postCanParameterFile(
    files: File[],
    paramType: string,
    dryrun: boolean = true
  ): Observable<ImportParamtersFileResponse> {
    let file = files[0];
    let formData: FormData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<ImportParamtersFileResponse>(
      `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${PARAMETERS_IMPORT}?parameterType=${paramType}`,
      formData,
      {
        params: new HttpParams({ fromObject: { dryrun } })
      }
    );
  }

  public updateCanTemplate(template: ParameterTemplate): Observable<ParameterTemplate> {
    return this.http.put<ParameterTemplate>(
      `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/${template.id}`,
      template
    );
  }

  public updateCanTemplateParameters(id: number, parameterIds: ParameterTemplateMappingRequest): Observable<void> {
    return this.http.put<void>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/${id}/${PARAMS}`, parameterIds);
  }

  public deleteTemplateById(id: number): Observable<void> {
    return this.http.delete<void>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/${id}`);
  }

  public getTemplateById(id: number): Observable<ParameterTemplate> {
    return this.http.get<ParameterTemplate>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/${id}`);
  }

  public getTemplateParameterByTemplateId(id: number): Observable<Parameter[]> {
    return this.http.get<Parameter[]>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/${id}/${PARAMS}`);
  }

  public postCanTemplate(params: Templates): Observable<ParameterTemplate> {
    return this.http.post<ParameterTemplate>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}`, params);
  }

  public getCanParametersForTemplate(parameters: any): Observable<ParametersResponse> {
    const body: RequestBody = getRequestBody(parameters);

    body.filters.push({ field: 'parameterType', operator: OPERATORS.equals, values: [PARAMETERS_TYPES.can] });

    return this.http.post<ParametersResponse>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES_SEARCH}`, body);
  }

  public deleteParameterById(id: number): Observable<void> {
    return this.http.delete<void>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${id}`);
  }

  public deleteProfileParameterById(canId: number): Observable<void> {
    return this.http.delete<void>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_PARAMETERS}/${canId}`);
  }

  public deleteMetricByIds(riotMetricIds: string[]): Observable<void> {
    return this.http.delete<void>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${RIOT_METRIC}`, {
      body: { riotMetricIds }
    });
  }

  public generateRIOTMetricBulk(metrics: RiotMetric[]): Observable<{ metrics: any[] }> {
    return this.http.post<{ metrics: any[] }>(`${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${RIOT_METRIC}/${BULK}`, {
      metrics
    });
  }

  public postParamConfigFile(
    files: FormData,
    deviceType: string,
    dryrun: boolean = true
  ): Observable<ImportParamtersFileResponse[]> {
    return this.http.post<ImportParamtersFileResponse[]>(
      `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${BULK_UPLOAD}?dryrun=${dryrun}&deviceType=${deviceType}`,
      files
    );
  }
}
