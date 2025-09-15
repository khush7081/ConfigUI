import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import {
  SIGNALS_SERVICE_BASE_URL,
  API_VERSION_1,
  CATALOGS,
  CATALOGS_DBC,
  PARAMETERS,
  IMPORT
} from '@constants/api.constants';
import { ImportDBCBody } from './dbc.model';
import { DBCService } from './dbc.service';

describe('DBCService', () => {
  let httpTestingController: HttpTestingController;
  let dbcService: DBCService;
  const params = {
    sortModel: [],
    filterModel: {},
    startRow: 0,
    limit: 25,
    serviceParam: 2
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DBCService]
    });
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  beforeEach(inject([DBCService], (service: DBCService) => {
    dbcService = service;
  }));

  afterEach(() => {
    httpTestingController.verify();
  });

  it('getDbcTechTypes should return data', () => {
    dbcService.getDbcTechTypes(params).subscribe(data => {
      expect(data.items).toEqual([]);
    });
    const req = httpTestingController.expectOne({
      method: 'Post',
      url: `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}`
    });
    req.flush({ totalRecords: 0, items: [] });
  });

  it('getCanParameterForTechType should return data', () => {
    dbcService.getCanParameterForTechType(params).subscribe(data => {
      expect(data.items).toEqual([]);
    });
    const req = httpTestingController.expectOne({
      method: 'Post',
      url: `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${CATALOGS_DBC}/${params.serviceParam}/${PARAMETERS}`
    });
    req.flush({ totalRecords: 0, items: [] });
  });

  it('importDBC should return data', () => {
    const body: ImportDBCBody = { techType: '123456', file: new File([], 'Test.csv') };
    dbcService.importDBC(body).subscribe(data => {
      expect(data.type).toBe('TEST');
    });
    const req = httpTestingController.expectOne({
      method: 'Post',
      url: `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${CATALOGS_DBC}/${body.techType}/${IMPORT}?file=${body.file.name}`
    });
    req.flush({ type: 'TEST' });
  });

  it('getDBCStatus should return data', () => {
    const techType: string = '123456';
    dbcService.getDBCStatus(techType).subscribe(data => {
      expect(data.type).toEqual('test');
    });
    const req = httpTestingController.expectOne({
      method: 'Get',
      url: `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${CATALOGS_DBC}/${techType}`
    });
    req.flush({ type: 'test' });
  });
});
