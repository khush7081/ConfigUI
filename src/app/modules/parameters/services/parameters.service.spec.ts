import { ParameterTemplate } from 'src/app/modules/parameters/services/parameters-template.models';
import { inject, TestBed } from '@angular/core/testing';
import { ParametersService } from './parameters.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {
  API_VERSION_2,
  CAN_TEMPLATES_SEARCH,
  CAN_PARAMETERS,
  GENERATE,
  CAN_TEMPLATES,
  CAN_SERVICE_BASE_URL,
  FILTER_VALUES,
  TEMPLATE,
  PARAMS,
  PARAMETERS_IMPORT,
  FAMILY_CODES,
  RIOT_METRIC,
  BULK
} from '@constants/api.constants';
import { Parameter } from './parameters.models';
import { Grid } from '@interfaces/api.interface';
import { ParameterTemplateMappingRequest, Templates } from './parameters-template.models';

describe('ParametersService', () => {
  let httpTestingController: HttpTestingController;
  let parameterService: ParametersService;
  const baseUrl = `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}`;
  const params = {
    sortModel: [],
    filterModel: {},
    startRow: 0,
    limit: 25
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ParametersService]
    });
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  beforeEach(inject([ParametersService], (service: ParametersService) => {
    parameterService = service;
  }));

  afterEach(() => {
    httpTestingController.verify();
  });

  it('getParameters should return data', () => {
    const parameters = [{ id: 1, name: 'test' }] as Parameter[];
    parameterService.getParameters(params).subscribe(data => {
      expect(data.items).toEqual(parameters);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_PARAMETERS}/search`
    });

    req.flush({ items: [{ id: 1, name: 'test' }] });
  });

  it('getCanParameterTemplates should return data', () => {
    const parameters = [{ id: 1, name: 'test' }] as Parameter[];
    parameterService.getCanParameterTemplates(params).subscribe(data => {
      expect(data.items).toEqual(parameters);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_TEMPLATES_SEARCH}`
    });

    req.flush({ items: [{ id: 1, name: 'test' }] });
  });

  it('getSignalParameterTemplates should return data', () => {
    const parameters = [{ id: 1, name: 'test' }] as Parameter[];
    parameterService.getSignalParameterTemplates(params).subscribe(data => {
      expect(data.items).toEqual(parameters);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_TEMPLATES_SEARCH}`
    });

    req.flush({ items: [{ id: 1, name: 'test' }] });
  });

  it('getParameterTemplateById should return data', () => {
    const parameter = { id: 1, name: 'test' } as Parameter;
    parameterService.getParameterTemplateById(1).subscribe(data => {
      expect(data).toEqual(parameter);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CAN_TEMPLATES}/1`
    });
    req.flush({ id: 1, name: 'test' });
  });

  it('getParameterById should return data', () => {
    const parameter = { id: 1, name: 'test' } as Parameter;
    parameterService.getParameterById(1).subscribe(data => {
      expect(data).toEqual(parameter);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CAN_PARAMETERS}/1`
    });

    req.flush({ id: 1, name: 'test' });
  });

  it('generateParameters should return data', () => {
    const parameters = [{ id: 1, name: 'test' }] as Parameter[];
    parameterService.generateParameters([1]).subscribe(data => {
      expect(data).toEqual({ parameters });
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_PARAMETERS}/${GENERATE}`
    });

    req.flush({ parameters: [{ id: 1, name: 'test' }] });
  });

  it('updateCanParameterTemplates should return data', () => {
    const parameter = { id: 1, name: 'test' } as Parameter;
    parameterService.updateCanParameterTemplates(1, parameter).subscribe(data => {
      expect(data).toEqual(parameter);
    });
    const req = httpTestingController.expectOne({
      method: 'PUT',
      url: `${baseUrl}/${CAN_TEMPLATES}/1`
    });

    req.flush({ id: 1, name: 'test' });
  });

  it('getFilterValues should return data', () => {
    const filterValues: string[] = ['1', '2'];
    parameterService.getFilterValues('CAN', 'line').subscribe(data => {
      expect(data).toEqual(filterValues);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CAN_PARAMETERS}/${FILTER_VALUES}?parameterType=CAN&fieldName=line`
    });

    req.flush(['1', '2']);
  });

  it('getFamilyCodes should return data', () => {
    const filterValues: string[] = ['GEARBOX_OIL_TEMP', 'DRY_YIELD_AVG'];
    parameterService.getFamilyCodes().subscribe(data => {
      expect(data).toEqual(filterValues);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CAN_TEMPLATES}/${FAMILY_CODES}`
    });

    req.flush(['GEARBOX_OIL_TEMP', 'DRY_YIELD_AVG']);
  });

  it('createParameter should return data', () => {
    const parameter = { id: 1, name: 'test' } as Parameter;
    parameterService.createParameter(parameter).subscribe(data => {
      expect(data).toEqual(parameter);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_PARAMETERS}`
    });

    req.flush({ id: 1, name: 'test' });
  });

  it('updateParameter should return data', () => {
    const parameter = { id: 1, name: 'test' } as Parameter;
    parameterService.updateParameter(1, parameter).subscribe(data => {
      expect(data).toEqual(parameter);
    });
    const req = httpTestingController.expectOne({
      method: 'PUT',
      url: `${baseUrl}/${CAN_PARAMETERS}/1`
    });

    req.flush({ id: 1, name: 'test' });
  });

  it('createCanParameterTemplates should return data', () => {
    const parameter = { id: 1, name: 'test' } as Parameter;
    parameterService.createCanParameterTemplates([parameter]).subscribe(data => {
      expect(data).toEqual([parameter]);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_TEMPLATES}`
    });

    req.flush([{ id: 1, name: 'test' }]);
  });

  it('getCanTemplateParameters should return data', () => {
    const templates: Grid<ParameterTemplate> = {
      totalRecords: 2,
      page: 0,
      limit: 2,
      items: [
        { id: 1, name: 'sample name 1', description: 'sample description 1', type: 'CAN' },
        { id: 2, name: 'sample name 2', description: 'sample description 2', type: 'CAN' }
      ]
    };

    parameterService
      .getCanTemplateParameters({
        page: 0,
        limit: 200,
        sortModel: [],
        filterModel: []
      })
      .subscribe(data => {
        expect(data).toEqual(templates);
      });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/search`
    });

    req.flush(templates);
  });

  it('getSignalTemplateParameters should return data', () => {
    const templates: Grid<ParameterTemplate> = {
      totalRecords: 2,
      page: 0,
      limit: 2,
      items: [
        { id: 1, name: 'sample name 1', description: 'sample description 1', type: 'SIGNAL' },
        { id: 2, name: 'sample name 2', description: 'sample description 2', type: 'SIGNAL' }
      ]
    };

    parameterService
      .getSignalTemplateParameters({
        page: 0,
        limit: 200,
        sortModel: [],
        filterModel: []
      })
      .subscribe(data => {
        expect(data).toEqual(templates);
      });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${TEMPLATE}/search`
    });

    req.flush(templates);
  });

  it('postCanParameterFile should return data', () => {
    let fileResult = {
      validItems: { fileName: 'file.csv', items: [] },
      validationErrors: { fileName: 'file.csv', errors: [] }
    };

    parameterService.postCanParameterFile([new File([], 'file.csv')], 'CAN').subscribe(data => {
      expect(data).toEqual(fileResult);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CAN_SERVICE_BASE_URL}/${API_VERSION_2}/${CAN_TEMPLATES}/${PARAMETERS_IMPORT}?parameterType=CAN&dryrun=true`
    });

    req.flush(fileResult);
  });

  it('deleteTemplateById should be called', () => {
    parameterService.deleteTemplateById(1).subscribe(() => {});
    const req = httpTestingController.expectOne({
      method: 'DELETE',
      url: `${baseUrl}/${TEMPLATE}/1`
    });
    expect(req.request.method).toBe('DELETE');
    req.flush({ id: 1, name: 'test' });
  });

  it('updateCanTemplate should return data', () => {
    const template = {
      id: 1,
      name: 'test',
      description: 'test description'
    } as ParameterTemplate;
    parameterService.updateCanTemplate(template).subscribe(data => {
      expect(data.id).toEqual(template.id);
    });
    const req = httpTestingController.expectOne({
      method: 'PUT',
      url: `${baseUrl}/${TEMPLATE}/${template.id}`
    });

    req.flush({ id: 1, name: 'test' });
  });

  it('updateCanTemplateParameters should return data', () => {
    const parameter = { params: [1, 2] } as ParameterTemplateMappingRequest;
    parameterService.updateCanTemplateParameters(1, parameter).subscribe();
    const req = httpTestingController.expectOne({
      method: 'PUT',
      url: `${baseUrl}/${TEMPLATE}/1/${PARAMS}`
    });
    expect(req.request.body).toEqual({ params: [1, 2] });

    req.flush({ id: 1, name: 'test' });
  });

  it('getTemplateById should return data', () => {
    const id = 1;
    const response: ParameterTemplate = {
      id: 1,
      name: 'template 1',
      type: 'CAN',
      description: 'test description'
    };
    parameterService.getTemplateById(id).subscribe(data => {
      expect(data).toEqual(response);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${TEMPLATE}/${id}`
    });

    req.flush(response);
  });

  it('getTemplateParameterByTemplateId should return data', () => {
    const id = 1;
    const response: Parameter = {
      id: 1,
      name: 'template 1',
      domain: '',
      profile: '',
      confidential: false,
      signed: false,
      deleted: false,
      offset: 0,
      resolution: 0,
      valueType: '',
      parameterType: '',
      familyCode: '',
      reportType: '',
      unit: '',
      unitCode: '',
      encodedValues: {},
      displayUnitCodes: {},
      visibility: '',
      min: 0,
      max: 0,
      minSamples: 1,
      maxSamples: 1,
      samplingPeriod: 0,
      displayName: '',
      userVisible: false,
      parameter: '',
      samplingFrequency: 0,
      artifactId: '123'
    };
    parameterService.getTemplateParameterByTemplateId(id).subscribe(data => {
      expect(data).toEqual([response]);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${TEMPLATE}/${id}/${PARAMS}`
    });

    req.flush([response]);
  });

  it('postCanTemplate should return data', () => {
    const template = {
      name: 'test',
      description: 'test description'
    } as Templates;
    parameterService.postCanTemplate(template).subscribe((data: ParameterTemplate) => {
      expect(data.name).toEqual(template.name);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${TEMPLATE}`
    });

    req.flush({ id: 1, name: 'test' });
  });

  it('getCanParametersForTemplate should return data', () => {
    const parameters = [{ id: 1, name: 'test' }] as Parameter[];
    parameterService.getCanParametersForTemplate(params).subscribe(data => {
      expect(data.items).toEqual(parameters);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_TEMPLATES_SEARCH}`
    });

    req.flush({ items: [{ id: 1, name: 'test' }] });
  });

  it('deleteParameterById should be called', () => {
    parameterService.deleteParameterById(1).subscribe(() => {});
    const req = httpTestingController.expectOne({
      method: 'Delete',
      url: `${baseUrl}/${CAN_TEMPLATES}/1`
    });
    expect(req.request.method).toBe('DELETE');
    req.flush({ id: 1, name: 'test' });
  });

  it('deleteProfileParameterById should be called', () => {
    parameterService.deleteProfileParameterById(1).subscribe(() => {});
    const req = httpTestingController.expectOne({
      method: 'Delete',
      url: `${baseUrl}/${CAN_PARAMETERS}/1`
    });
    expect(req.request.method).toBe('DELETE');
    req.flush({ id: 1, name: 'test' });
  });

  it('generateParametersBulk should send a POST request and return data', () => {
    const parameters: Parameter[] = [{ id: 1, name: 'test' }] as Parameter[];
    parameterService.generateParametersBulk(parameters, 'PCM').subscribe(data => {
      expect(data.items).toEqual(parameters);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_PARAMETERS}/bulk?deviceType=PCM`
    });

    expect(req.request.body).toEqual({ items: parameters });
    req.flush({ items: parameters });
  });

  it('getTemplateFilterValues should return data', () => {
    const filterValues: string[] = ['value1', 'value2'];
    const fieldName = 'testField';
    parameterService.getTemplateFilterValues(fieldName).subscribe(data => {
      expect(data).toEqual(filterValues);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CAN_TEMPLATES}/${FILTER_VALUES}?fieldName=testField`
    });
    expect(req.request.method).toBe('GET');
    req.flush(filterValues);
  });

  it('deleteMetricById should be called', () => {
    parameterService.deleteMetricByIds(['123']).subscribe(() => {});
    const req = httpTestingController.expectOne({
      method: 'DELETE',
      url: `${baseUrl}/${RIOT_METRIC}`
    });
    expect(req.request.method).toBe('DELETE');
    req.flush(['123']);
  });

  it('generateRIOTMetricBulk should return data', () => {
    const metric = [
      {
        metricName: 'm1',
        name: null,
        window: 10,
        category: 'parameterGroup',
        canId: 'canId',
        parameterId: 'id',
        configurationId: 'configid',
        revision: '1',
        artifactId: '12345'
      }
    ] as any[];
    parameterService.generateRIOTMetricBulk(metric).subscribe(data => {
      expect(data.metrics).toEqual([
        {
          metricName: 'm1',
          name: '123',
          window: 10,
          category: 'parameterGroup',
          canId: 'canId',
          parameterId: 'id',
          configurationId: 'configid',
          revision: '1',
          artifactId: '12345'
        }
      ]);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${RIOT_METRIC}/${BULK}`
    });
    req.flush({
      metrics: [
        {
          metricName: 'm1',
          name: '123',
          window: 10,
          category: 'parameterGroup',
          canId: 'canId',
          parameterId: 'id',
          configurationId: 'configid',
          revision: '1',
          artifactId: '12345'
        }
      ]
    });
  });

  it('getCanParameterTemplates should handle serviceParam condition and return data', () => {
    const parameters = {
      sortModel: [],
      filterModel: {},
      startRow: 0,
      limit: 25,
      serviceParam: { field: 'testField', operator: 'equals', values: ['testValue'] }
    };
    const response = [{ id: 1, name: 'test' }] as Parameter[];

    parameterService.getCanParameterTemplates(parameters).subscribe(data => {
      expect(data.items).toEqual(response);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CAN_TEMPLATES_SEARCH}`
    });

    expect(
      req.request.body.filters.some(
        (filter: { field: string; operator: string; values: string[] }) =>
          filter.field === 'parameterType' && filter.operator === 'equals' && filter.values.includes('CAN')
      )
    ).toBeFalsy();

    expect(
      req.request.body.filters.some(
        (filter: { field: string; operator: string; values: string[] }) =>
          filter.field === 'deleted' && filter.operator === 'equals' && filter.values.includes('false')
      )
    ).toBeFalsy();

    expect(req.request.body.filters).toContain(parameters.serviceParam);

    req.flush({ items: response });
  });
});
