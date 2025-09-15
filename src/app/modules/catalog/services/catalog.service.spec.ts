import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { API_VERSION_1, CATALOGS, PARAMETERS, DDI, SIGNALS_SERVICE_BASE_URL, IMPORT } from '@constants/api.constants';
import { CatalogService } from './catalog.service';

describe('CatalogService', () => {
  let httpTestingController: HttpTestingController;
  let catalogService: CatalogService;
  const params = {
    sortModel: [],
    filterModel: {},
    startRow: 0,
    limit: 25
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CatalogService]
    });
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  beforeEach(inject([CatalogService], (service: CatalogService) => {
    catalogService = service;
  }));

  afterEach(() => {
    httpTestingController.verify();
  });

  it('getCatalogs should return data', () => {
    catalogService.getCatalogs(params).subscribe(data => {
      expect(data.items).toEqual([]);
    });
    const req = httpTestingController.expectOne({
      method: 'Post',
      url: `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${DDI}/${DDI}/${PARAMETERS}`
    });
    req.flush({ totalRecords: 0, items: [] });
  });

  it('getCatalogStatus should return data', () => {
    catalogService.getCatalogStatus().subscribe(data => {
      expect(data.type).toEqual('TEST');
    });
    const req = httpTestingController.expectOne({
      method: 'Get',
      url: `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${DDI}/${DDI}`
    });
    req.flush({ type: 'TEST' });
  });

  it('importDDICatalog should return data', () => {
    const response = {
      lastStatus: { status: 'SUCCESS' },
      lastSuccessDate: '01.01.2022',
      parametersCount: 0,
      destinationCatalog: 'DDI',
      type: 'DDI',
      lastSuccessImportedBy: {
        firstName: 'Test',
        lastName: 'Test',
        email: 'test@cnhi'
      }
    } as any;

    catalogService.importDDICatalog(new File([], 'file.txt')).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${SIGNALS_SERVICE_BASE_URL}/${API_VERSION_1}/${CATALOGS}/${DDI}/${DDI}/${IMPORT}?file=file.txt`
    });

    req.flush(response);
  });
});
