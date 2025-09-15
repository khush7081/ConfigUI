import {
  ASSIGNMENT_ENTITIES,
  ASSIGNMENT_ENTITIES_SEARCH,
  CONFIGURATIONS_SEARCH,
  FAULT_CATALOGS,
  API_VERSION_1,
  COMPOSED,
  CAS_SERVICE_BASE_URL,
  ASSIGNMENT,
  REVISIONS,
  ARTIFACTS,
  CONFIG_UI_BASE_URL,
  DEVICE_TYPES,
  CONFIGURATIONS,
  LAST_UPDATED_BY_USER,
  ASSIGNMENT_ENTITIES_UPLOAD_FILE,
  GENERATE_EMPTY_ARTIFACT,
  PROFILE_UPLOAD_FILE
} from '@constants/api.constants';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProfilesService } from './profiles.service';
import {
  ArtifactsBody,
  BlankArtifactRequest,
  BlankArtifacts,
  Configuration,
  ImportAssignmentEntitiesFileResponse,
  Revision
} from './profiles.model';
import { PRODUCT_ITEM_TYPES } from '@constants/general.constants';

describe('ProfilesService', () => {
  let httpTestingController: HttpTestingController;
  let profilesService: ProfilesService;
  const baseUrl = `${CONFIG_UI_BASE_URL}/${API_VERSION_1}`;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProfilesService]
    });
    httpTestingController = TestBed.inject(HttpTestingController);
    profilesService = TestBed.inject(ProfilesService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('createProfile should return data', () => {
    const profile = { name: 'test' } as Configuration;
    profilesService.createConfiguration({ name: 'test', domain: 'AG' }).subscribe(data => {
      expect(data).toEqual(profile);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CONFIGURATIONS}`
    });
    req.flush({ name: 'test' });
  });

  it('updateProfile should return data', () => {
    const profile = { name: 'test' } as Configuration;
    profilesService.updateConfiguration('1', { name: 'test', domain: 'AG' }).subscribe(data => {
      expect(data).toEqual(profile);
    });
    const req = httpTestingController.expectOne({
      method: 'PUT',
      url: `${baseUrl}/${CONFIGURATIONS}/1`
    });
    req.flush({ name: 'test' });
  });

  it('createNewRevision should handle error', () => {
    const errorMessage = 'Failed to create new revision';
    profilesService.createNewRevision('123', 2, false).subscribe(
      () => fail('should have failed with the error message'),
      error => {
        expect(error.error.message).toContain(errorMessage);
      }
    );

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CONFIGURATIONS}/123/${REVISIONS}`
    });
    expect(req.request.body).toEqual({ version: 2, isVisibleOnUI: false });
    req.flush({ message: errorMessage }, { status: 500, statusText: 'Server Error' });
  });

  it('updateRevision should return data', () => {
    profilesService.updateRevision('1', 1, { comment: 'test' }).subscribe(data => {
      expect(data.comment).toBe('test');
    });
    const req = httpTestingController.expectOne({
      method: 'PUT',
      url: `${baseUrl}/${CONFIGURATIONS}/1/${REVISIONS}/1`
    });
    req.flush({ comment: 'test' });
  });

  it('getRevisionById should return data', () => {
    profilesService.getRevisionById('1', '1').subscribe(data => {
      expect(data.comment).toBe('test');
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CONFIGURATIONS}/1/${REVISIONS}/1`
    });
    req.flush({ comment: 'test' });
  });

  it('getArtifacts should return data', () => {
    profilesService.getArtifacts('1', 1, 'CAN').subscribe(data => {
      expect(data.content.canParameters.lines).toEqual([]);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CONFIGURATIONS}/1/${REVISIONS}/1/${ARTIFACTS}/CAN`
    });
    req.flush({ content: { canParameters: { lines: [] } } });
  });

  it('updateArtifacts should return data', () => {
    const body: ArtifactsBody = {
      content: {
        schema_version: '1.0',
        profileName: 'test',
        tag: 'CM1X',
        description: 'test',
        faultCatalog: 'test',
        isUniversal: false,
        revision: '1',
        models: ['123456789'],
        canParameters: {
          lines: [],
          signalParameters: [],
          complexParameters: []
        },
        canLines: []
      }
    };
    profilesService.updateArtifacts('1', 1, 'CAN', body).subscribe(data => {
      expect(data.content.canParameters.lines).toEqual([]);
    });
    const req = httpTestingController.expectOne({
      method: 'PUT',
      url: `${baseUrl}/${CONFIGURATIONS}/1/${REVISIONS}/1/${ARTIFACTS}/CAN`
    });
    req.flush({ content: { canParameters: { lines: [] } } });
  });

  it('activateRevision should return data', () => {
    profilesService.activateArtifacts({ configurationId: '1', version: 1, artifactTypes: [] }).subscribe(data => {
      expect(data).toEqual({ assignmentId: '1' });
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CAS_SERVICE_BASE_URL}/${API_VERSION_1}/${ASSIGNMENT}`
    });
    req.flush({ assignmentId: '1' });
  });

  it('getProfileById should return data', () => {
    const profile = { id: '1', name: 'test' } as Configuration;
    profilesService.getConfigurationById('1').subscribe(data => {
      expect(data).toEqual(profile);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CONFIGURATIONS}/1`
    });
    req.flush({ id: '1', name: 'test' });
  });

  it('getConfigurations should return data', () => {
    const profiles = [{ id: '1', name: 'test' }] as Configuration[];
    const parameters = {
      filterModel: {
        name: {
          filter: 'test',
          type: 'equals'
        }
      },
      serviceParam: [
        {
          field: 'updatedBy',
          operator: 'equals',
          values: ['test@test.com']
        }
      ],
      sortModel: [],
      startRow: 25,
      limit: 25
    };
    profilesService.getConfigurations(parameters).subscribe(data => {
      expect(data.configurations).toEqual(profiles);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${COMPOSED}/${CONFIGURATIONS_SEARCH}`
    });

    req.flush({ configurations: profiles });
  });

  it('getConfigurations should set isVisibleOnTop when id is present on first page', () => {
    const profiles = [{ id: '09725b2b-75c4-48b7-824e-75e59c07011c', name: 'test' }] as Configuration[];

    const parameters = {
      limit: 25,
      startRow: 0,
      endRow: 25,
      rowGroupCols: [],
      valueCols: [],
      pivotCols: [],
      pivotMode: false,
      groupKeys: [],
      filterModel: {},
      sortModel: [],
      serviceParam: [
        {
          field: 'isHidden',
          operator: '=',
          values: ['false']
        },
        {
          field: 'id',
          operator: '=',
          values: ['09725b2b-75c4-48b7-824e-75e59c07011c']
        }
      ]
    };

    profilesService.getConfigurations(parameters).subscribe(data => {
      expect(data.configurations).toEqual(profiles);
    });

    const expectedBody = {
      filters: [
        {
          field: 'isHidden',
          operator: '=',
          values: ['false']
        },
        {
          field: 'id',
          operator: '=',
          values: ['09725b2b-75c4-48b7-824e-75e59c07011c']
        }
      ],
      sort: [
        {
          field: 'updatedAt',
          direction: 'desc'
        }
      ],
      page: 0,
      limit: 25,
      isVisibleOnTop: true
    };

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${COMPOSED}/${CONFIGURATIONS_SEARCH}`
    });

    expect(req.request.body).toEqual(expectedBody);
    req.flush({ configurations: profiles });
  });

  it('getProfileRevisions should return data', () => {
    const revisions = [{ version: 1 }] as Revision[];
    profilesService.getConfigurationRevisions('abc').subscribe(data => {
      expect(data.items).toEqual(revisions);
    });

    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CONFIGURATIONS}/abc/${REVISIONS}?sortBy=createdAt&orderBy=desc&page=0&size=10`
    });

    req.flush({ items: revisions });
  });

  it('getAssignmentEntities should return data', () => {
    profilesService.getAssignmentEntities('123').subscribe(data => {
      expect(data.assignmentEntities).toEqual([
        { livestreamMode: true, name: 'test', type: PRODUCT_ITEM_TYPES.techType }
      ]);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${CONFIGURATIONS}/${ASSIGNMENT_ENTITIES}?configurationId=123`
    });

    req.flush({ assignmentEntities: [{ livestreamMode: true, name: 'test', type: PRODUCT_ITEM_TYPES.techType }] });
  });

  it('getSearchAssignmentEntities should return data', () => {
    const getSearchAssignmentEntitiesReq = {
      filters: [{ field: 'name', operator: 'like', values: ['510251000%'] }],
      sort: [{ field: 'name', direction: 'asc' }],
      limit: 40,
      page: 0
    };
    const getSearchAssignmentEntitiesRes = {
      items: [{ id: 'bc6ef3f6-e3f7-43a4-add5-b90cc0249c03', name: '510251000' }],
      totalRecords: 1,
      page: 0,
      limit: 40
    };
    profilesService.getSearchAssignmentEntities(getSearchAssignmentEntitiesReq).subscribe(data => {
      expect(data).toEqual(getSearchAssignmentEntitiesRes);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${ASSIGNMENT_ENTITIES_SEARCH}`
    });

    req.flush(getSearchAssignmentEntitiesRes);
  });

  it('getDeviceTypes should return data', () => {
    profilesService.getDeviceTypes().subscribe(data => {
      expect(data).toEqual([{ name: 'CM1X', description: 'CM1X' }]);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${DEVICE_TYPES}`
    });

    req.flush([{ name: 'CM1X', description: 'CM1X' }]);
  });

  // it('getAssociations should return data', () => {
  //   profilesService.getAssociations().subscribe(data => {
  //     expect(data).toEqual({ D1: ['AM53'] });
  //   });
  //   const req = httpTestingController.expectOne({
  //     method: 'GET',
  //     url: `${baseUrl}/${CONFIGURATIONS}/${ASSOCIATIONS}`
  //   });
  //   req.flush({ D1: ['AM53'] });
  // });

  it('getLastUpdateByUser should return data', () => {
    let getLastUpdateByUserRes = [{ email: 'test.test1@123', firstName: 'test', lastName: 'test1' }];
    profilesService.getLastUpdateByUser().subscribe(data => {
      expect(data).toEqual(getLastUpdateByUserRes);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${LAST_UPDATED_BY_USER}`
    });

    req.flush(getLastUpdateByUserRes);
  });

  it('getFaultCatalogs should return data', () => {
    profilesService.getFaultCatalogs().subscribe(data => {
      expect(data).toEqual(['Fault 1']);
    });
    const req = httpTestingController.expectOne({
      method: 'GET',
      url: `${baseUrl}/${FAULT_CATALOGS}`
    });

    req.flush(['Fault 1']);
  });

  describe('downloadArtifactFile', () => {
    it('should make correct GET request for CSV', () => {
      profilesService.downloadArtifactFile(
        '1',
        1,
        'CAN',
        'test-version-1-type-CAN',
        'csv',
        'text/csv;charset=utf-8',
        'text',
        false
      );
      const req = httpTestingController.expectOne({
        method: 'GET',
        url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/1/${REVISIONS}/1/${ARTIFACTS}/CAN.csv`
      });
      expect(req.request.method).toEqual('GET');
      req.flush({});
    });

    it('should make correct GET request for ZIP (all artifacts)', () => {
      profilesService.downloadArtifactFile('1', 1, '', 'test-version-1', 'zip', 'application/zip', 'blob', true);
      const req = httpTestingController.expectOne({
        method: 'GET',
        url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/1/${REVISIONS}/1/${ARTIFACTS}/ALL.json`
      });
      expect(req.request.method).toEqual('GET');
      req.flush(new ArrayBuffer(0));
    });
  });

  it('postAssignmentEntitiesFile should return data', () => {
    let fileResult: ImportAssignmentEntitiesFileResponse = {
      validItems: [],
      validationErrors: []
    };

    profilesService.postAssignmentEntitiesFile([new File([], 'file.xlsx')], 'CM1X', 'VIN', '12345').subscribe(data => {
      expect(data).toEqual(fileResult);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${ASSIGNMENT_ENTITIES_UPLOAD_FILE}?file=file.xlsx&deviceType=CM1X&type=VIN&configurationId=12345`
    });

    req.flush(fileResult);
  });

  it('generateEmptyArtifacts should return data', () => {
    const blankArtifact = { configurationId: 'test', version: 1, artifactTypes: [] } as BlankArtifactRequest;
    const response = {} as BlankArtifacts;
    profilesService.generateEmptyArtifacts(blankArtifact).subscribe(data => {
      expect(data).toEqual(response);
    });
    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/${blankArtifact.configurationId}/${REVISIONS}/${blankArtifact.version}/${GENERATE_EMPTY_ARTIFACT}`
    });
    req.flush(response);
  });

  it('deleteArtifact should delete data', () => {
    profilesService.deleteArtifact('123-456-789', 1, 'CAN').subscribe(() => {});

    const req = httpTestingController.expectOne({
      method: 'DELETE',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/123-456-789/${REVISIONS}/1/${ARTIFACTS}/CAN`
    });
    expect(req.request.method).toEqual('DELETE');
    req.flush({});
  });

  it('delete configuration should delete data', () => {
    profilesService.deleteConfiguration('123-456-789').subscribe(() => {});

    const req = httpTestingController.expectOne({
      method: 'DELETE',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/123-456-789`
    });
    expect(req.request.method).toEqual('DELETE');
    req.flush({});
  });

  it('delete profile version should delete data', () => {
    profilesService.deleteProfileVersion('123-456-789', 1).subscribe(() => {});

    const req = httpTestingController.expectOne({
      method: 'DELETE',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${CONFIGURATIONS}/123-456-789/${REVISIONS}/1`
    });
    expect(req.request.method).toEqual('DELETE');
    req.flush({});
  });

  it('postConfigurationProfileFile should include both can and duty files for CM1X', () => {
    let fileResult: any = {
      validItems: [],
      validationErrors: []
    };
    const formData = new FormData();

    formData.append('can', new File([], 'canFile.xlsx'));
    formData.append('duty', new File([], 'dutyFile.xlsx'));
    formData.append('deviceType', 'CM1X');

    profilesService.postConfigurationProfileFile(formData).subscribe(data => {
      expect(data).toEqual(fileResult);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${PROFILE_UPLOAD_FILE}`
    });

    req.flush(fileResult);
    httpTestingController.verify();
  });

  it('postConfigurationProfileFile should include metrics, canDriverSpn, and complex files for PCMR and name in query', () => {
    const fileResult: any = {
      validItems: [],
      validationErrors: []
    };

    const metricsFile = new File([], 'metrics.json');
    const driverFile = new File([], 'driver.json');
    const complexFile = new File([], 'complex.json');
    const pfFile = new File([], 'pf.json');

    const formData = new FormData();
    formData.append('metricsFile', metricsFile);
    formData.append('canDriverSpnFile', driverFile);
    formData.append('complexFile', complexFile);
    formData.append('pfDriverFile', pfFile);
    formData.append('deviceType', 'PCMR');

    const name = 'TestConfig_PCMR';
    formData.append('configName', name);

    profilesService.postConfigurationProfileFile(formData).subscribe(data => {
      expect(data).toEqual(fileResult);
    });

    const req = httpTestingController.expectOne(
      request =>
        request.method === 'POST' && request.url === `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${PROFILE_UPLOAD_FILE}`
    );

    const requestBody = req.request.body as FormData;
    expect(requestBody.has('metricsFile')).toBeTrue();
    expect(requestBody.has('canDriverSpnFile')).toBeTrue();
    expect(requestBody.has('complexFile')).toBeTrue();
    expect(requestBody.has('pfDriverFile')).toBeTrue();
    expect(requestBody.has('deviceType')).toBeTrue();
    expect(requestBody.has('configName')).toBeTrue();

    expect(requestBody.get('metricsFile')).toEqual(metricsFile);
    expect(requestBody.get('canDriverSpnFile')).toEqual(driverFile);
    expect(requestBody.get('complexFile')).toEqual(complexFile);
    expect(requestBody.get('pfDriverFile')).toEqual(pfFile);
    expect(requestBody.get('deviceType')).toEqual('PCMR');
    expect(requestBody.get('configName')).toEqual(name);

    req.flush(fileResult);
  });

  it('postConfigurationProfileFile should include only can file for PCM or PCMF if duty and mh are missing', () => {
    let fileResult: any = {
      validItems: [],
      validationErrors: []
    };
    const formData = new FormData();

    formData.append('can', new File([], 'canFile.xlsx'));
    formData.append('deviceType', 'PCM');

    profilesService.postConfigurationProfileFile(formData).subscribe(data => {
      expect(data).toEqual(fileResult);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${PROFILE_UPLOAD_FILE}`
    });

    req.flush(fileResult);
    httpTestingController.verify();
  });

  it('postConfigurationProfileFile should include both duty and mh files for PCM or PCMF if both are present', () => {
    let fileResult: any = {
      validItems: [],
      validationErrors: []
    };
    const formData = new FormData();

    formData.append('can', new File([], 'canFile.xlsx'));
    formData.append('duty', new File([], 'dutyFile.xlsx'));
    formData.append('mh', new File([], 'mhFile.xlsx'));
    formData.append('deviceType', 'PCM');

    profilesService.postConfigurationProfileFile(formData).subscribe(data => {
      expect(data).toEqual(fileResult);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${PROFILE_UPLOAD_FILE}`
    });

    req.flush(fileResult);
    httpTestingController.verify();
  });

  it('postConfigurationProfileFile should include only duty file for PCM or PCMF if mh is missing', () => {
    let fileResult: any = {
      validItems: [],
      validationErrors: []
    };
    const formData = new FormData();

    formData.append('can', new File([], 'canFile.xlsx'));
    formData.append('duty', new File([], 'dutyFile.xlsx'));
    formData.append('deviceType', 'PCM');

    profilesService.postConfigurationProfileFile(formData).subscribe(data => {
      expect(data).toEqual(fileResult);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${CONFIG_UI_BASE_URL}/${API_VERSION_1}/${PROFILE_UPLOAD_FILE}`
    });

    req.flush(fileResult);
    httpTestingController.verify();
  });

  it('dulplicateProfile should return data', () => {
    const response = {
      id: 'new-id',
      name: 'New Profile',
      description: 'New Profile Description',
      deviceType: 'Device Type',
      isDefault: false,
      domain: 'Domain',
      createdBy: 'User',
      createdDate: '2023-11-21T00:00:00Z',
      lastModifiedBy: 'User',
      lastModifiedDate: '2023-11-21T00:00:00Z',
      version: 1,
      status: 'Active',
      artifacts: [],
      assignmentEntities: [],
      minSoftwareVersion: '1.0.0'
    } as unknown as Configuration;

    profilesService.dulplicateProfile('test-id', 'New_Profile', 1).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CONFIGURATIONS}/test-id?name=New_Profile&version=1`
    });
    expect(req.request.body).toEqual({});
    req.flush(response);
  });

  it('dulplicateProfile should handle error', () => {
    const errorMessage = 'Failed to duplicate profile';
    profilesService.dulplicateProfile('test-id', 'New_Profile', 1).subscribe(
      () => fail('should have failed with the error message'),
      error => {
        expect(error.error.message).toContain(errorMessage);
      }
    );

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CONFIGURATIONS}/test-id?name=New_Profile&version=1`
    });
    expect(req.request.body).toEqual({});
    req.flush({ message: errorMessage }, { status: 500, statusText: 'Server Error' });
  });

  it('dulplicateProfile should handle network error', () => {
    const errorMessage = 'Unknown Error';
    profilesService.dulplicateProfile('test-id', 'New_Profile', 1).subscribe(
      () => fail('should have failed with the network error'),
      error => {
        expect(error.message).toContain(errorMessage);
      }
    );

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CONFIGURATIONS}/test-id?name=New_Profile&version=1`
    });
    expect(req.request.body).toEqual({});
    req.error(new ErrorEvent('Network error'), { status: 0, statusText: 'Unknown Error' });
  });

  it('dulplicateProfile should handle validation error', () => {
    const errorMessage = 'Validation error';
    profilesService.dulplicateProfile('test-id', 'New_Profile', 1).subscribe(
      () => fail('should have failed with the validation error'),
      error => {
        expect(error.error.message).toContain(errorMessage);
      }
    );

    const req = httpTestingController.expectOne({
      method: 'POST',
      url: `${baseUrl}/${CONFIGURATIONS}/test-id?name=New_Profile&version=1`
    });
    expect(req.request.body).toEqual({});
    req.flush({ message: errorMessage }, { status: 400, statusText: 'Bad Request' });
  });
});
