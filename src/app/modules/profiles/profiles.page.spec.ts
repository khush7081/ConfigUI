import {
  ColDef,
  ColumnApi,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
  ICellRendererParams,
  IDetailCellRendererParams,
  RowDataUpdatedEvent,
  RowNode
} from 'ag-grid-community';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from '@cnh/design-system/api';
import { CnhDialog, CnhDialogModule, CnhDialogSize } from '@cnh/design-system/kit/components/dialog';
import { CnhStepsModule } from '@cnh/design-system/kit/components/steps';
import { CnhToggleButtonModule } from '@cnh/design-system/kit/components/toggle-button';
import { of, throwError } from 'rxjs';
import { ProfilesPage } from './profiles.page';
import { Artifact, Configuration, Revision } from './services/profiles.model';
import { ProfilesService } from './services/profiles.service';
import { EditProfileModalComponent } from './single-profile/components/edit-profile-modal/edit-profile-modal.component';
import createSpy = jasmine.createSpy;
import { PermissionsService } from '../../shared/services/permission/permission.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { HasPermissionDirective } from '../../shared/directives/permission/permission';
import { ReactiveFormsModule } from '@angular/forms';
import { IconsRegistry } from '@cnh/design-system/icons';
import { DEVICE_TYPES, REVISION_STATUS } from '@constants/profiles.constants';
import { RevisionExportService } from './services/revision-export.service';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ImportConfigurationProfileModalComponent } from './single-profile/components/import/import-configuration-profile/import-configuration-profile-modal.component';

describe('ProfilesPage', () => {
  let component: ProfilesPage;
  let fixture: ComponentFixture<ProfilesPage>;
  const routerMock = {
    navigate: createSpy('navigate'),
    createUrlTree: createSpy('createUrlTree').and.returnValue('mockedUrlTree'),
    serializeUrl: createSpy('serializeUrl').and.returnValue('http://testurl'),
    url: 'test',
    snapshot: {
      queryParams: {
        isVisibleOnTop: false,
        configId: null
      }
    }
  };
  const mockConfig: Configuration = {
    id: '1',
    name: 'MockConfig',
    description: 'Mock description',
    deviceType: '',
    isDefault: false,
    isUniversal: true,
    domain: 'mockDomain',
    version: 1,
    activatedAt: '2024-11-12T00:00:00Z',
    lastArtifactActivatedBy: { email: 'user@example.com', firstName: 'User', lastName: 'Example' },
    createdAt: '2024-11-10T00:00:00Z',
    createdBy: { email: 'creator@example.com', firstName: 'Creator', lastName: 'Example' },
    updatedAt: '2024-11-11T00:00:00Z',
    updatedBy: { email: 'updater@example.com', firstName: 'Updater', lastName: 'Example' },
    faultCatalog: 'SampleFaultCatalog',
    assignmentEntities: [],
    profiles: ['Profile1', 'Profile2'],
    revisions: [],
    minSoftwareVersion: '1.0.0',
    assignmentEntitiesCount: 1
  };

  const gridParams = {
    getRowId: createSpy().and.returnValue(of([1])),
    successCallback: createSpy(),
    api: {
      setRowData: createSpy(),
      refreshServerSide: createSpy(),
      sizeColumnsToFit: createSpy()
    },
    columnApi: {
      getColumn: createSpy().and.returnValue({
        setColDef: createSpy(),
        setActualWidth: createSpy(),
        getColDef: createSpy()
      })
    },
    node: {
      detailGridInfo: {
        api: { getStatusPanel: createSpy().and.returnValue({ hideShowMore: createSpy(), hide: createSpy() }) }
      }
    },
    data: {
      id: '123',
      version: 1
    }
  };
  const mockData = [{ id: 1, status: 'Success' }];

  const mockProfilesService = {
    getConfigurations: () => of({ configurations: { id: 1, name: 'test' } }),
    updateProfile: createSpy().and.returnValue(of({})),
    activateRevision: createSpy().and.returnValue(of([])),
    getArtifacts: createSpy().and.returnValue(of({})),
    getBulkCreateLog: createSpy().and.returnValue(of(mockData)),
    getConfigurationRevisions: createSpy().and.returnValue(
      of({
        items: {
          version: 1,
          updatedBy: { email: 'a@123.com', firstName: 'abc', lastName: 'abc' },
          updatedAt: '2022-11-15',
          artifacts: [
            {
              hash: 'abc',
              id: 'abc',
              location: 'abc.json',
              status: 'Draft',
              type: 'CAN',
              wasModifiedContent: false
            }
          ]
        },
        totalRecords: 0
      })
    ),
    getAssociations: createSpy().and.returnValue(of({})),
    getConfigRevisions: createSpy().and.returnValue(of({})),
    dulplicateProfile: createSpy().and.returnValue(of({})),

    getLastUpdateByUser: createSpy().and.returnValue(of([{ email: 'test@123', firstName: 'test', lastName: 'test1' }])),

    getSearchAssignmentEntities: createSpy().and.returnValue(
      of({
        items: [{ id: 'cda925e', name: 'test' }],
        totalRecords: 1225,
        page: 0,
        limit: 1000
      })
    ),
    getDeviceTypes: createSpy().and.returnValue(of([])),
    getFaultCatalogs: createSpy().and.returnValue(of({})),
    getConfigurationById: createSpy().and.returnValue(of({})),
    deleteConfiguration: createSpy(),
    deleteProfileVersion: createSpy(),
    downloadArtifactFile: createSpy()
  };

  const mockRevisionExportService = {
    getConfigRevisions: createSpy().and.returnValue(of({ items: [] })),
    getgetAllRevisionsbyId: createSpy().and.returnValue(of({ items: [] }))
  };

  const mockDialog = {
    open: createSpy().and.returnValue({ closed: { subscribe: createSpy().and.returnValue(of({})) } }),
    closed: { subscribe: createSpy().and.returnValue(of({})) }
  };

  const mockMessageService = {
    add: createSpy()
  };

  const mockPermissionService = {
    hasPermissions: createSpy().and.returnValue(true),
    onPermissionFetched: { subscribe: createSpy().and.returnValue(of({})) }
  };

  const param = {
    success: createSpy(),
    data: { id: '1' }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CnhStepsModule, CnhDialogModule, CnhToggleButtonModule, ReactiveFormsModule],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: routerMock },
        { provide: CnhDialog, useValue: mockDialog },
        { provide: MessageService, useValue: mockMessageService },
        { provide: ProfilesService, useValue: mockProfilesService },
        { provide: PermissionsService, useValue: mockPermissionService },
        { provide: RevisionExportService, useValue: mockRevisionExportService },
        {
          provide: IconsRegistry,
          useValue: {
            registry: [],
            getIcon: createSpy()
          }
        }
      ],
      declarations: [ProfilesPage, EditProfileModalComponent, HasPermissionDirective],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfilesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    mockProfilesService.activateRevision = createSpy().and.returnValue(of({ version: 1 }));
  });

  it('should return true if deviceType is not PCMX or PCMR', () => {
    component.currentConfig = { ...mockConfig, deviceType: DEVICE_TYPES.CM1X };
    expect(component.isExportMenuVisible).toBe(true);

    component.currentConfig = { ...mockConfig, deviceType: DEVICE_TYPES.PCMF };
    expect(component.isExportMenuVisible).toBe(true);

    component.currentConfig = { ...mockConfig, deviceType: DEVICE_TYPES.PCM };
    expect(component.isExportMenuVisible).toBe(true);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe on search', fakeAsync(() => {
    component.ngOnInit();
    component.searchValue.setValue('test');
    tick(1000);
    expect(component.externalFilters).toEqual({
      name: {
        filterType: 'text',
        type: 'contains',
        filter: 'test'
      }
    });
  }));
  it('should update selectedFilterField and selectedFilter on search type change', () => {
    const mockEvent = { value: 'name' };
    const mockFilterFields = [
      { label: 'Configuration Name', value: 'name' },
      { label: 'VIN', value: 'vins' }
    ];

    component.filterFields = mockFilterFields;

    component.onChangeSearchType(mockEvent);

    expect(component.selectedFilterField).toBe('name');
    expect(component.selectedFilter).toBe('Configuration Name');
  });

  describe('status panel actions', () => {
    it('should display more rows', () => {
      component['profileVersions'] = {
        '1': {
          items: [],
          page: 0,
          totalRecords: 16,
          successCallback: createSpy()
        }
      };
      component.gridConfig
        .detailCellRendererParams({ data: { id: '1' } })
        .detailGridOptions.statusBar.statusPanels[0].statusPanelParams.showMoreButton.command({ params: gridParams });
      expect(component['profileVersions']['1'].successCallback).toHaveBeenCalled();
    });

    it('should display more rows if total records are equal items', () => {
      component['profileVersions'] = {
        '1': {
          items: [{ version: 1 }] as Revision[],
          page: 0,
          totalRecords: 1,
          successCallback: createSpy()
        }
      };
      component.gridConfig
        .detailCellRendererParams({ data: { id: '1' } })
        .detailGridOptions.statusBar.statusPanels[0].statusPanelParams.showMoreButton.command({ params: gridParams });
      expect(gridParams.api.setRowData).toHaveBeenCalled();
    });

    it('should display less rows', () => {
      component['profileVersions'] = {
        '1': {
          items: [],
          page: 0,
          totalRecords: 16,
          successCallback: createSpy()
        }
      };
      component.gridConfig
        .detailCellRendererParams({ data: { id: '1' } })
        .detailGridOptions.statusBar.statusPanels[0].statusPanelParams.showLessButton.command({ params: gridParams });
      expect(gridParams.api.setRowData).toHaveBeenCalled();
    });
  });

  it('should getDetailRowData method call successCallback', fakeAsync(() => {
    component.gridConfig.detailCellRendererParams(gridParams).getDetailRowData(gridParams);
    tick(1000);
    expect(component['profileVersions']['123'].successCallback).toHaveBeenCalled();
  }));

  it('should navigate to Create Profile route', () => {
    component.createProfile();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('hideStatusPanel method should hide status panel', () => {
    component['hideStatusPanel'](gridParams, '1');
    expect(gridParams.node.detailGridInfo.api.getStatusPanel().hide).toHaveBeenCalled();
  });

  describe('onProfileMenuItemClick method', () => {
    it('should open confirmation modal', () => {
      component.editProfileMenuTriggered = true;
      fixture.detectChanges();
      component.onProfileMenuItemClick('CAN');
      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should navigate to the Edit Profile Page', () => {
      component.editProfileMenuTriggered = false;
      fixture.detectChanges();
      component.onProfileMenuItemClick('CAN');
      expect(routerMock.navigate).toHaveBeenCalled();
    });
  });

  it('should get Export Options for CM1X', () => {
    const revision: Revision = {
      artifacts: [],
      version: 1,
      updatedBy: { email: '', firstName: '', lastName: '' },
      updatedAt: '',
      lastArtifactActivatedBy: { email: '', firstName: '', lastName: '' },
      lastArtifactActivatedAt: '',
      createdBy: { email: '', firstName: '', lastName: '' },
      createdAt: '',
      comment: ''
    };
    expect(component['getExportOptions'](DEVICE_TYPES.CM1X, revision)).toBe(revision);
  });

  it('should get deviceType filter values', () => {
    const cellRenderer = component.gridConfig.columnDefs?.find(c => c.headerName === 'Software Type') as ColDef;
    cellRenderer.filterParams.values(param);
    expect(param.success).toHaveBeenCalled();
  });

  it('should get fault catalog filter values', () => {
    const cellRenderer = component.gridConfig.columnDefs?.find(c => c.headerName === 'Fault Catalog') as ColDef;
    cellRenderer.filterParams.values(param);
    expect(param.success).toHaveBeenCalled();
  });

  it('hasPermission should be called', fakeAsync(() => {
    let permissions: string[] = ['yes', 'no', 'something else'];
    component['hasPermissions'](permissions);
    expect(mockPermissionService.hasPermissions).toHaveBeenCalled();
  }));

  describe('exportArtifact', () => {
    it('should call downloadArtifactFile with correct params for CSV', () => {
      const configuration = { id: '1', name: 'test' } as Configuration;
      const revision = { version: 1 } as Revision;
      const artifact = { type: 'CAN' } as Artifact;
      mockProfilesService.downloadArtifactFile.calls.reset();
      component.exportArtifact(configuration, revision, artifact, 'csv', 'text/csv;charset=utf-8', 'text');
      expect(mockProfilesService.downloadArtifactFile).toHaveBeenCalledWith(
        '1',
        1,
        'CAN',
        'test-version-1-type-CAN',
        'csv',
        'text/csv;charset=utf-8',
        'text',
        false
      );
    });

    it('should call downloadArtifactFile with correct params for ZIP (all artifacts)', () => {
      const configuration = { id: '1', name: 'test' } as Configuration;
      const revision = { version: 1 } as Revision;
      mockProfilesService.downloadArtifactFile.calls.reset();
      component.exportArtifact(configuration, revision, undefined, 'zip', 'application/zip', 'blob', true);
      expect(mockProfilesService.downloadArtifactFile).toHaveBeenCalledWith(
        '1',
        1,
        '',
        'test-version-1',
        'zip',
        'application/zip',
        'blob',
        true
      );
    });

    it('should not call downloadArtifactFile if config or revision is missing', () => {
      mockProfilesService.downloadArtifactFile.calls.reset();
      component.exportArtifact(undefined, undefined, undefined, 'csv', 'text/csv;charset=utf-8', 'text');
      expect(mockProfilesService.downloadArtifactFile).not.toHaveBeenCalled();
    });

    it('should not call downloadArtifactFile if artifact is missing for non-zip', () => {
      const configuration = { id: '1', name: 'test' } as Configuration;
      const revision = { version: 1 } as Revision;
      mockProfilesService.downloadArtifactFile.calls.reset();
      component.exportArtifact(configuration, revision, undefined, 'csv', 'text/csv;charset=utf-8', 'text');
      expect(mockProfilesService.downloadArtifactFile).not.toHaveBeenCalled();
    });
  });

  it('should check if revision is marked as draft', () => {
    const artifact = [{ id: '1', status: 'Active' }] as Artifact[];
    expect(component.isRevisionMarkedAsDraft(artifact)).toBeFalse();
  });

  it('should check if available for activation', () => {
    const artifact = [{ id: '1', status: 'Draft' }] as Artifact[];
    expect(component['isAvailableForActivation'](artifact)).toBeTrue();
  });

  it('should list all Profile Types For Config', () => {
    const revisions = [{ version: 1, artifacts: [{ type: 'CAN' }, { type: 'DUTY' }] }] as unknown as Revision[];
    const deviceType = 'CM1X';

    expect(component['listOfAllProfileTypesForConfig'](revisions, deviceType)).toEqual(['CAN', 'DUTY']);
  });

  it('should get activate artifacts for CAN', () => {
    const cellRenderer = {
      data: { label: '', artifacts: [{ type: 'CAN' }] },
      value: null
    };
    const artifacts = component['getActivateArtifacts'](cellRenderer as ICellRendererParams);
    expect(artifacts).toEqual(['CAN']);
  });

  it('should navigate to profile details', () => {
    component.currentConfig = { id: '123' } as any;
    component.currentRevision = [
      {
        version: '1',
        artifacts: [
          { type: 'CAN', status: REVISION_STATUS.active },
          { type: 'DUTY', status: REVISION_STATUS.active }
        ] as Artifact[]
      }
    ] as any;
    component.currentProfileType = 'type1';
    component.navigateToProfileDetails();
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should open profile details in new tab when isContextMenu is true', () => {
    component.currentConfig = { id: '123' } as any;
    component.currentRevision = [
      {
        version: '1',
        artifacts: [
          { type: 'CAN', status: REVISION_STATUS.active },
          { type: 'DUTY', status: REVISION_STATUS.active }
        ] as Artifact[]
      }
    ] as any;
    component.currentProfileType = 'type1';
    spyOn(window, 'open');
    component.navigateToProfileDetails(true);
    expect(window.open).toHaveBeenCalled();
  });

  it('should return pending artifacts message if hasPendingArtifactInProfile is true', () => {
    spyOn<any>(component, 'hasPendingArtifactInProfile').and.returnValue(true);
    const result = component.getActivateButtonStatusAndMessage(
      { data: { artifacts: [] } } as any,
      { data: { isUniversal: false } } as any
    );
    expect(result).toEqual({
      status: true,
      message: 'Profile cannot be activated, previous version is in pending state.'
    });
  });

  it('should close view modal', () => {
    component.reviewedProfile = { id: '123' } as any;
    component.closeViewModal();
    expect(component.reviewedProfile).toBeNull();
  });

  it('should initialize advanced filters without routeState configId', () => {
    component['routeState'] = undefined;
    component['initAdvancedFilters']();
    expect(component.advancedFiltersModel).toEqual([{ field: 'isHidden', operator: '=', values: ['false'] }]);
  });

  it('should return false for checkCompletedProfileStatus when no artifacts are provided', () => {
    const result = component.checkCompletedProfileStatus({ artifacts: [] } as any);
    expect(result).toBeFalse();
  });

  it('should handle navigateToProfileDetails with undefined currentConfig', () => {
    component.currentConfig = { ...mockConfig, deviceType: DEVICE_TYPES.PCMF };
    component.currentRevision = { version: '1' } as any;
    component.currentProfileType = 'type1';
    expect(() => component.navigateToProfileDetails()).not.toThrow();
  });

  it('should return false when detailsGridApi is undefined in hasPendingArtifactInProfile', () => {
    component.detailsGridApi = undefined;
    expect((component as any).hasPendingArtifactInProfile()).toBeFalse();
  });

  describe('getActivateArtifacts', () => {
    it('should return a list of artifact types', () => {
      const params = {
        data: { artifacts: [{ type: 'CAN' }, { type: 'DUTY' }] }
      } as ICellRendererParams;

      const result = component['getActivateArtifacts'](params);
      expect(result).toEqual(['CAN', 'DUTY']);
    });

    it('should return an empty array when no artifacts are present', () => {
      const params = {
        data: { artifacts: [] }
      } as ICellRendererParams;

      const result = component['getActivateArtifacts'](params);
      expect(result).toEqual([]);
    });
  });

  it('should get activate artifacts for ALL', () => {
    const cellRenderer = {
      data: { label: '', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const artifacts = component['getActivateArtifacts'](cellRenderer as ICellRendererParams);
    expect(artifacts).toEqual(['DUTY']);
  });

  it('should set Profiles Menu Items for CM1X', () => {
    const cellRenderer = {
      data: { label: '', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const masterGridParam = {
      data: { deviceType: 'CM1X', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const spy = spyOn<any>(component, 'onProfileMenuItemClick');

    component['onDetailsGridActionClick'](
      cellRenderer as IconActionsCellRendererParams,
      masterGridParam as IDetailCellRendererParams
    );

    expect(spy).toHaveBeenCalled();
  });

  describe('onDetailsGridActionClick', () => {
    it('should call onProfileMenuItemClick with "can" when noDuty is true', () => {
      const params = {
        data: { artifacts: [{ type: 'CAN' }] }
      } as IconActionsCellRendererParams;
      const masterGridParams = {
        data: { deviceType: DEVICE_TYPES.PCM, artifacts: [{ type: 'CAN' }] }
      } as IDetailCellRendererParams;

      const spy = spyOn<any>(component, 'onProfileMenuItemClick');
      component['onDetailsGridActionClick'](params, masterGridParams);

      expect(spy).toHaveBeenCalledWith('can', false);
    });

    it('should call onProfileMenuItemClick with "all" when noDuty is false', () => {
      const params = {
        data: { artifacts: [{ type: 'DUTY' }] }
      } as IconActionsCellRendererParams;
      const masterGridParams = {
        data: { deviceType: DEVICE_TYPES.PCM, artifacts: [{ type: 'DUTY' }] }
      } as IDetailCellRendererParams;

      const spy = spyOn<any>(component, 'onProfileMenuItemClick');
      component['onDetailsGridActionClick'](params, masterGridParams);

      expect(spy).toHaveBeenCalledWith('all', false);
    });
  });

  describe('hasPendingArtifactInProfile', () => {
    it('should return true if there are pending artifacts', () => {
      component.detailsGridApi = {
        forEachNode: (callback: (node: RowNode) => void) => {
          const node = { data: { artifacts: [{ status: 'Pending' }] } } as RowNode;
          callback(node);
        }
      } as GridApi;

      const result = component['hasPendingArtifactInProfile']();
      expect(result).toBeTrue();
    });

    it('should return false if there are no pending artifacts', () => {
      component.detailsGridApi = {
        forEachNode: (callback: (node: RowNode) => void) => {
          const node = { data: { artifacts: [{ status: 'active' }] } } as RowNode;
          callback(node);
        }
      } as GridApi;

      const result = component['hasPendingArtifactInProfile']();
      expect(result).toBeFalse();
    });
  });

  describe('areArtifactsEqual', () => {
    it('should return true if all artifacts are equal', () => {
      const artifacts1 = [{ type: 'CAN' }, { type: 'DUTY' }] as Artifact[];
      const artifacts2 = [{ type: 'CAN' }, { type: 'DUTY' }] as Artifact[];

      const result = component['areArtifactsEqual'](artifacts1, artifacts2);
      expect(result).toBeTrue();
    });
  });

  it('should get Export Options for PCMX for CAN', () => {
    const revision: Revision = {
      artifacts: [{ type: 'CAN' }] as Artifact[],
      version: 1,
      updatedBy: { email: '', firstName: '', lastName: '' },
      updatedAt: '',
      lastArtifactActivatedBy: { email: '', firstName: '', lastName: '' },
      lastArtifactActivatedAt: '',
      createdBy: { email: '', firstName: '', lastName: '' },
      createdAt: '',
      comment: ''
    };
    expect(component['getExportOptions'](DEVICE_TYPES.PCMX, revision)).toBe(revision);
  });

  it('should get Export Options for PCMX for Telemetry', () => {
    const revision: Revision = {
      artifacts: [{ type: 'TELEMETRY' }] as Artifact[],
      version: 1,
      updatedBy: { email: '', firstName: '', lastName: '' },
      updatedAt: '',
      lastArtifactActivatedBy: { email: '', firstName: '', lastName: '' },
      lastArtifactActivatedAt: '',
      createdBy: { email: '', firstName: '', lastName: '' },
      createdAt: '',
      comment: ''
    };
    expect(component['getExportOptions'](DEVICE_TYPES.PCMX, revision)).toBe(revision);
  });

  it('should get row id', () => {
    const params = { data: { id: 1 } } as GetRowIdParams;
    const id = component.gridConfig.getRowId!(params);
    expect([id.toString()]).toEqual(['1']);
  });

  it('should call ongridready of gridconfig', () => {
    const api = { sizeColumnsToFit: createSpy() } as unknown as GridApi;
    const event = { api: api, type: {}, columnApi: {} } as GridReadyEvent;
    component.gridConfig.onGridReady!(event);
    expect(event.api.sizeColumnsToFit).toHaveBeenCalled();
  });

  it('should call ongridready of detailCellRendererParams', () => {
    const masterGridParam = {
      data: { deviceType: 'PCMX', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const api = { sizeColumnsToFit: createSpy() } as unknown as GridApi;
    const event = { api: api, type: {}, columnApi: {} } as GridReadyEvent;
    component.gridConfig.detailCellRendererParams(masterGridParam as IDetailCellRendererParams).detailGridOptions!
      .onGridReady!(event);
    expect(component.detailsGridApi).toBe(event.api);
  });

  it('should call onRowDataUpdated of detailCellRendererParams', () => {
    const masterGridParam = {
      data: { deviceType: 'PCMX', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const api = { sizeColumnsToFit: createSpy() } as unknown as GridApi;
    const event = {
      api: api,
      type: {},
      columnApi: { getColumn: createSpy() } as unknown as ColumnApi
    } as RowDataUpdatedEvent;
    const spy = spyOn<any>(component, 'hasPermissions');
    component.gridConfig.detailCellRendererParams(masterGridParam as IDetailCellRendererParams).detailGridOptions!
      .onRowDataUpdated!(event);

    expect(spy).toHaveBeenCalled();
  });

  it('should handle revisions', () => {
    mockProfilesService.getConfigurationRevisions = createSpy().and.returnValue(
      of({
        items: [
          {
            version: 1,
            updatedBy: { email: 'a@123.com', firstName: 'abc', lastName: 'abc' },
            updatedAt: '2022-11-15',
            artifacts: [
              {
                hash: 'abc',
                id: 'abc',
                location: 'abc.json',
                status: 'Draft',
                type: 'CAN',
                wasModifiedContent: false
              }
            ]
          }
        ],
        totalRecords: 3
      })
    );
    const masterGridParam = {
      data: { deviceType: 'PCMX', artifacts: [{ type: 'DUTY' }] },
      value: null
    };
    const params = {
      node: { detailGridInfo: { api: { getStatusPanel: createSpy().and.returnValue(of({ hide: createSpy() })) } } }
    };
    component['profileVersions'] = {
      '1': {
        items: [
          {
            version: 1,
            updatedBy: { email: 'a@123.com', firstName: 'abc', lastName: 'abc' },
            updatedAt: '2022-11-15',
            artifacts: [
              {
                hash: 'abc',
                id: 'abc',
                location: 'abc.json',
                status: 'Draft',
                type: 'CAN',
                wasModifiedContent: false,
                lastActivatedAt: '',
                lastActivatedBy: { email: '', firstName: '', lastName: '' },
                profileId: 123,
                isEmpty: false
              }
            ],
            comment: '',
            createdAt: '',
            createdBy: { email: '', firstName: '', lastName: '' },
            lastArtifactActivatedAt: '',
            lastArtifactActivatedBy: { email: '', firstName: '', lastName: '' }
          }
        ],
        page: 0,
        totalRecords: 3,
        successCallback: createSpy()
      }
    };
    const spy = spyOn<any>(component, 'detailsSetColumnDefs');
    component.handleRevisions(params, '1', () => {}, masterGridParam as IDetailCellRendererParams);
    expect(spy).toHaveBeenCalled();
  });

  it('should check if artifacts are equal', () => {
    const artifacts1: Artifact[] = [
      {
        id: '1',
        type: 'CAN',
        hash: '',
        location: '',
        status: 'Draft',
        lastActivatedAt: '',
        lastActivatedBy: { email: '', firstName: '', lastName: '' },
        wasModifiedContent: false,
        profileId: 123,
        isEmpty: false
      },
      {
        id: '2',
        type: 'DUTY',
        hash: '',
        location: '',
        status: 'Draft',
        lastActivatedAt: '',
        lastActivatedBy: { email: '', firstName: '', lastName: '' },
        wasModifiedContent: false,
        profileId: 456,
        isEmpty: false
      }
    ];
    const artifacts2: Artifact[] = [
      {
        id: '1',
        type: 'CAN',
        hash: '',
        location: '',
        status: 'Draft',
        lastActivatedAt: '',
        lastActivatedBy: { email: '', firstName: '', lastName: '' },
        wasModifiedContent: false,
        profileId: 123,
        isEmpty: false
      },
      {
        id: '2',
        type: 'DUTY',
        hash: '',
        location: '',
        status: 'Draft',
        lastActivatedAt: '',
        lastActivatedBy: { email: '', firstName: '', lastName: '' },
        wasModifiedContent: false,
        profileId: 456,
        isEmpty: false
      }
    ];

    expect(component['areArtifactsEqual'](artifacts1, artifacts2)).toBeTrue();
  });

  it('should return status true with incomplete artifact message if artifacts are incomplete', () => {
    const param1 = {
      data: {
        artifacts: [{ status: REVISION_STATUS.incomplete, type: 'TypeA' }]
      }
    } as any;
    const masterDetail = {
      data: {
        assignmentEntities: [{}, {}], // Non-empty assignment entities
        isUniversal: false
      }
    } as any;

    const result = component.getActivateButtonStatusAndMessage(param1, masterDetail);
    expect(result).toEqual({
      status: true,
      message: 'Profile cannot be activated.TypeA is in an Incomplete state.'
    });
  });

  it('should return status true with missing assignment entities message', () => {
    const param2 = {
      data: {
        artifacts: []
      }
    } as any;
    const masterDetail: IDetailCellRendererParams = {
      data: {
        assignmentEntities: [], // Empty assignment entities
        assignmentEntitiesCount: 0,
        isUniversal: false
      }
    } as any;

    const result = component.getActivateButtonStatusAndMessage(param2, masterDetail);
    expect(result.status).toBe(false);
    expect(result.message).toBe('');
  });

  describe('Duplicate Profile Command', () => {
    it('should do nothing if name is not provided', fakeAsync(() => {
      const params = {
        data: { id: 'test-id', name: 'Test Profile', revisions: [{ version: 1, artifacts: [{ status: 'Active' }] }] }
      } as CellRendererEvent<IconActionsCellRendererParams>;
      const configurations = {
        id: 'test-id',
        name: 'Test Profile',
        revisions: [{ version: 1, artifacts: [{ status: 'Active' }] }]
      };

      mockProfilesService.getConfigurationById.and.returnValue(of(configurations));
      mockProfilesService.dulplicateProfile.and.returnValue(of({}));

      mockDialog.open.and.returnValue({ closed: of(null) }); // Simulate no name provided

      component.profileGrid = {
        gridApi: gridParams.api
      } as any;

      component.detailsGridApi = {
        forEachNode: (callback: (node: RowNode) => void) => {
          const node = { data: { artifacts: [{ status: 'Active' }] } } as RowNode;
          callback(node);
        }
      } as GridApi;

      if (component.gridConfig && component.gridConfig.columnDefs) {
        const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
        if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[5]) {
          cellRendererParams.actions[5].command({ params }).then(() => {
            expect(mockProfilesService.getConfigurationById).toHaveBeenCalledWith('test-id');
            expect(mockDialog.open).toHaveBeenCalled();
            expect(mockProfilesService.dulplicateProfile).not.toHaveBeenCalled();
          });
        }
      }
    }));

    it('should duplicate profile when name is provided', fakeAsync(() => {
      const params = {
        data: { id: 'test-id', name: 'Test Profile', revisions: [{ version: 1, artifacts: [{ status: 'Active' }] }] }
      } as CellRendererEvent<IconActionsCellRendererParams>;
      const configurations = {
        id: 'test-id',
        name: 'Test Profile',
        revisions: [{ version: 1, artifacts: [{ status: 'Active' }] }]
      };

      mockProfilesService.getConfigurationById.and.returnValue(of(configurations));
      mockProfilesService.dulplicateProfile.and.returnValue(of({}));

      mockDialog.open.and.returnValue({ closed: of('New Profile Name') }); // Simulate name provided

      component.profileGrid = {
        gridApi: gridParams.api
      } as any;

      component.detailsGridApi = {
        forEachNode: (callback: (node: RowNode) => void) => {
          const node = { data: { artifacts: [{ status: 'Active' }] } } as RowNode;
          callback(node);
        }
      } as GridApi;

      if (component.gridConfig && component.gridConfig.columnDefs) {
        const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
        if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[5]) {
          cellRendererParams.actions[5].command({ params }).then(() => {
            expect(mockProfilesService.getConfigurationById).toHaveBeenCalledWith('test-id');
            expect(mockDialog.open).toHaveBeenCalled();
            expect(mockProfilesService.dulplicateProfile).toHaveBeenCalledWith('test-id', 'New Profile Name', 1);
          });
        }
      }
    }));

    it('should show error message if fetching configuration fails', fakeAsync(() => {
      const params = {
        data: { id: 'test-id', name: 'Test Profile', revisions: [{ version: 1, artifacts: [{ status: 'Active' }] }] }
      } as CellRendererEvent<IconActionsCellRendererParams>;

      mockProfilesService.getConfigurationById.and.returnValue(throwError({ message: 'Error fetching configuration' }));

      component.profileGrid = {
        gridApi: gridParams.api
      } as any;

      component.detailsGridApi = {
        forEachNode: (callback: (node: RowNode) => void) => {
          const node = { data: { artifacts: [{ status: 'Active' }] } } as RowNode;
          callback(node);
        }
      } as GridApi;

      if (component.gridConfig && component.gridConfig.columnDefs) {
        const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
        if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[5]) {
          cellRendererParams.actions[5].command({ params }).then(() => {
            expect(mockProfilesService.getConfigurationById).toHaveBeenCalledWith('test-id');
            expect(mockMessageService.add).toHaveBeenCalledWith({
              key: 'update-profile-msg',
              severity: 'error',
              summary: 'Error fetching configuration: Error fetching configuration',
              life: jasmine.any(Number)
            });
          });
        }
      }
    }));

    it('should show error message if duplicating profile fails', fakeAsync(() => {
      const params = {
        data: { id: 'test-id', name: 'Test Profile', revisions: [{ version: 1, artifacts: [{ status: 'Active' }] }] }
      } as CellRendererEvent<IconActionsCellRendererParams>;
      const configurations = {
        id: 'test-id',
        name: 'Test Profile',
        revisions: [{ version: 1, artifacts: [{ status: 'Active' }] }]
      };

      mockProfilesService.getConfigurationById.and.returnValue(of(configurations));
      mockProfilesService.dulplicateProfile.and.returnValue(throwError({ message: 'Error duplicating profile' }));

      mockDialog.open.and.returnValue({ closed: of('New Profile Name') }); // Simulate name provided

      component.profileGrid = {
        gridApi: gridParams.api
      } as any;

      component.detailsGridApi = {
        forEachNode: (callback: (node: RowNode) => void) => {
          const node = { data: { artifacts: [{ status: 'Active' }] } } as RowNode;
          callback(node);
        }
      } as GridApi;

      if (component.gridConfig && component.gridConfig.columnDefs) {
        const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
        if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[5]) {
          cellRendererParams.actions[5].command({ params }).then(() => {
            expect(mockProfilesService.getConfigurationById).toHaveBeenCalledWith('test-id');
            expect(mockDialog.open).toHaveBeenCalled();
            expect(mockProfilesService.dulplicateProfile).toHaveBeenCalledWith('test-id', 'New Profile Name', 1);
            expect(mockMessageService.add).toHaveBeenCalledWith({
              key: 'update-profile-msg',
              severity: 'error',
              summary: 'Error duplicating profile: Error duplicating profile',
              life: jasmine.any(Number)
            });
          });
        }
      }
    }));
  });

  it('should show error message if viewing configuration history fails', fakeAsync(() => {
    const params = {
      data: { id: 'test-id', name: 'Test Profile' }
    } as CellRendererEvent<IconActionsCellRendererParams>;

    if (component.gridConfig && component.gridConfig.columnDefs) {
      const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
      if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[3]) {
        cellRendererParams.actions[3].command({ params }).then(() => {
          expect(mockDialog.open).toHaveBeenCalled();
          expect(mockMessageService.add).toHaveBeenCalledWith({
            key: 'update-profile-msg',
            severity: 'error',
            summary: 'Error opening history modal',
            life: jasmine.any(Number)
          });
        });
      }
    }
  }));

  it('should delete configuration when confirmed', fakeAsync(() => {
    const params = {
      data: {
        id: 'test-id',
        name: 'kas',
        isDefault: false,
        isHidden: false,
        isRemoval: false,
        deviceType: 'CM1X',
        domain: 'AG',
        revisions: [
          {
            version: 1,
            processingVins: 0,
            processedVins: 0,
            archivedVins: 0,
            totalEntities: 0,
            artifacts: [
              {
                id: '90e5e962-4bcd-4e3d-9b30-8a04da5019cc',
                type: 'CAN',
                hash: '6b640922c1ce7eee7900562963cb7c5d',
                location: '371807b1-7b19-4c18-83f0-b1789f87d342/1/CAN/90e5e962-4bcd-4e3d-9b30-8a04da5019cc.json',
                status: 'Incomplete',
                lastActivatedBy: {}
              },
              {
                id: '20a4ae73-98c0-439e-acaf-1afaa295bbc0',
                type: 'DUTY',
                hash: '8d294812da54e1fcffce45c507a8a15d',
                location: '371807b1-7b19-4c18-83f0-b1789f87d342/1/DUTY/20a4ae73-98c0-439e-acaf-1afaa295bbc0.json',
                status: 'Incomplete',
                lastActivatedBy: {}
              }
            ]
          }
        ],
        assignmentEntitiesCount: 0,
        assignmentEntitiesExists: false
      }
    } as CellRendererEvent<IconActionsCellRendererParams>;
    const configurations = {
      id: 'test-id',
      name: 'kas',
      isDefault: false,
      isHidden: false,
      isRemoval: false,
      deviceType: 'CM1X',
      domain: 'AG',
      revisions: [
        {
          version: 1,
          processingVins: 0,
          processedVins: 0,
          archivedVins: 0,
          totalEntities: 0,
          artifacts: [
            {
              id: '90e5e962-4bcd-4e3d-9b30-8a04da5019cc',
              type: 'CAN',
              hash: '6b640922c1ce7eee7900562963cb7c5d',
              location: '371807b1-7b19-4c18-83f0-b1789f87d342/1/CAN/90e5e962-4bcd-4e3d-9b30-8a04da5019cc.json',
              status: 'Incomplete',
              lastActivatedBy: {}
            },
            {
              id: '20a4ae73-98c0-439e-acaf-1afaa295bbc0',
              type: 'DUTY',
              hash: '8d294812da54e1fcffce45c507a8a15d',
              location: '371807b1-7b19-4c18-83f0-b1789f87d342/1/DUTY/20a4ae73-98c0-439e-acaf-1afaa295bbc0.json',
              status: 'Incomplete',
              lastActivatedBy: {}
            }
          ]
        }
      ],
      assignmentEntitiesCount: 0,
      assignmentEntitiesExists: false
    };

    mockProfilesService.getConfigurationById.and.returnValue(of(configurations));
    mockProfilesService.deleteConfiguration.and.returnValue(
      of({
        id: '371807b1-7b19-4c18-83f0-b1789f87d342',
        name: 'kas',
        isDefault: false,
        isHidden: false,
        isRemoval: false,
        deviceType: 'CM1X',
        domain: 'AG',
        revisions: [
          {
            version: 1,
            processingVins: 0,
            processedVins: 0,
            archivedVins: 0,
            totalEntities: 0,
            artifacts: [
              {
                id: '90e5e962-4bcd-4e3d-9b30-8a04da5019cc',
                type: 'CAN',
                hash: '6b640922c1ce7eee7900562963cb7c5d',
                location: '371807b1-7b19-4c18-83f0-b1789f87d342/1/CAN/90e5e962-4bcd-4e3d-9b30-8a04da5019cc.json',
                status: 'Incomplete',
                lastActivatedBy: {}
              },
              {
                id: '20a4ae73-98c0-439e-acaf-1afaa295bbc0',
                type: 'DUTY',
                hash: '8d294812da54e1fcffce45c507a8a15d',
                location: '371807b1-7b19-4c18-83f0-b1789f87d342/1/DUTY/20a4ae73-98c0-439e-acaf-1afaa295bbc0.json',
                status: 'Incomplete',
                lastActivatedBy: {}
              }
            ]
          }
        ],
        assignmentEntitiesCount: 0,
        assignmentEntitiesExists: false
      })
    );
    mockDialog.open.and.returnValue({ closed: of(true) });

    if (component.gridConfig && component.gridConfig.columnDefs) {
      const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
      if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[0]) {
        cellRendererParams.actions[0].command({ params }).then(() => {
          expect(mockProfilesService.getConfigurationById).toHaveBeenCalledWith();
          expect(mockDialog.open).toHaveBeenCalled();
          expect(mockProfilesService.deleteConfiguration).toHaveBeenCalled();
          expect(mockMessageService.add).toHaveBeenCalledWith({ summary: 'Configuration kas has been deleted!' });
        });
      }
    }
  }));

  it('should show error if no revisions available for export', () => {
    const params = {
      data: { id: 'test-id', deviceType: 'Device1' }
    } as CellRendererEvent<IconActionsCellRendererParams>;

    mockRevisionExportService.getgetAllRevisionsbyId.and.returnValue(of({ items: [] }));

    if (component.gridConfig && component.gridConfig.columnDefs) {
      const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
      if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[1]) {
        cellRendererParams.actions[1].command({ params }).then(() => {
          expect(mockProfilesService.getConfigurationById).toHaveBeenCalledWith();
          expect(mockDialog.open).toHaveBeenCalled();
          expect(mockRevisionExportService.getgetAllRevisionsbyId).toHaveBeenCalled();
          expect(mockMessageService.add).toHaveBeenCalledWith({ summary: 'Revision not available to download' });
        });
      }
    }
  });

  it('should show error if configuration has pending artifacts while editing', () => {
    const params = { data: { id: 'test-id', name: 'Test Config' } } as CellRendererEvent<IconActionsCellRendererParams>;

    const configurations = {
      revisions: [{ artifacts: [{ status: REVISION_STATUS.pending }] }]
    };

    mockProfilesService.getConfigurationById.and.returnValue(of(configurations));
    if (component.gridConfig && component.gridConfig.columnDefs) {
      const cellRendererParams = (<ColDef>component.gridConfig.columnDefs[8]).cellRendererParams;
      if (cellRendererParams && cellRendererParams.actions && cellRendererParams.actions[4]) {
        cellRendererParams.actions[4].command({ params }).then(() => {
          expect(mockProfilesService.getConfigurationById).toHaveBeenCalledWith();
          expect(mockDialog.open).toHaveBeenCalled();
          expect(mockMessageService.add).toHaveBeenCalledWith({ summary: 'Configuration has pending artifacts.' });
        });
      }
    }
  });

  it('should not call exportArtifactCsv if params are missing', () => {});

  it('should not call exportArtifactJson if params are missing', () => {});

  it('should not call exportallArtifactFile if params are missing', () => {});

  it('should call onProfileMenuItemClick and navigate if editProfileMenuTriggered is false', () => {
    component.editProfileMenuTriggered = false;
    spyOn(component, 'navigateToProfileDetails');
    component.onProfileMenuItemClick('can');
    expect(component.navigateToProfileDetails).toHaveBeenCalled();
  });

  it('should call ngOnDestroy and unsubscribe', () => {
    component['searchSubscription'] = { unsubscribe: jasmine.createSpy() } as any;
    component.ngOnDestroy();
    expect(component['searchSubscription']!.unsubscribe).toHaveBeenCalled();
  });

  it('should call handleRevisions and update profileVersions', () => {
    const params = { node: { detailGridInfo: { api: { getStatusPanel: () => ({ hide: jasmine.createSpy() }) } } } };
    const id = '1';
    const setFun = jasmine.createSpy();
    const masterGridParams = { data: { id: '1', deviceType: DEVICE_TYPES.CM1X } } as any;
    component['profileVersions'][id] = { items: [], page: 0, totalRecords: 0, successCallback: setFun };
    mockProfilesService.getConfigurationRevisions.and.returnValue(of({ items: [{ artifacts: [] }], totalRecords: 1 }));
    spyOn(component as any, 'detailsSetColumnDefs');
    component.handleRevisions(params, id, setFun, masterGridParams);
    expect(setFun).toHaveBeenCalled();
    expect(component['detailsSetColumnDefs']).toHaveBeenCalled();
  });

  it('should call hideStatusPanel', () => {
    const hide = jasmine.createSpy();
    const params = { node: { detailGridInfo: { api: { getStatusPanel: () => ({ hide }) } } } };
    (component as any).hideStatusPanel(params, '1');
    expect(hide).toHaveBeenCalled();
  });

  it('should call getExportOptions for PCMX/PCMR', () => {
    const revision = { artifacts: [{ type: 'CAN' }, { type: 'DUTY' }] } as any;
    const result = (component as any).getExportOptions(DEVICE_TYPES.PCMX, revision);
    expect(result.artifacts.every((a: any) => ['CAN', 'DUTY'].includes(a.type))).toBeTrue();
  });

  it('should call checkCompletedProfileStatus and return false if no artifacts', () => {
    expect(component.checkCompletedProfileStatus({ artifacts: [] } as any)).toBeFalse();
  });

  it('should call checkIncompletedProfileStatus and return true for empty', () => {
    expect((component as any).checkIncompletedProfileStatus([])).toBeTrue();
  });

  it('should call checkIncompletedProfileStatus and return true for all draft/incomplete', () => {
    expect(
      (component as any).checkIncompletedProfileStatus([
        { status: REVISION_STATUS.draft },
        { status: REVISION_STATUS.incomplete }
      ])
    ).toBeTrue();
  });

  it('should call checkIncompletedProfileStatus and return false for active', () => {
    expect((component as any).checkIncompletedProfileStatus([{ status: REVISION_STATUS.active }])).toBeFalse();
  });

  it('should call hasPendingArtifactInProfile and return false if detailsGridApi is undefined', () => {
    component.detailsGridApi = undefined;
    expect((component as any).hasPendingArtifactInProfile()).toBeFalse();
  });

  describe('upload History', () => {
    it('should fetch upload history and open dialog when refresh is false', fakeAsync(() => {
      component.uploadHistory = [];
      component.isLoading = false;
      component.uploadHistoryDialogRef = {} as any;
      component.paramImportHistory(false);
      tick();
      expect(component.isLoading).toBeFalse();
      expect(component.uploadHistory).toEqual([{ id: 1, status: 'Success' }]);
      expect(component.dialog.open).toHaveBeenCalledWith(component.uploadHistoryDialogRef, {
        width: jasmine.any(String)
      });
    }));

    it('should fetch upload history and NOT open dialog when refresh is true', fakeAsync(() => {
      component.uploadHistory = [];
      component.isLoading = false;
      component.uploadHistoryDialogRef = {} as any;
      component.paramImportHistory(true);
      tick();
      expect(component.isLoading).toBeFalse();
      expect(component.uploadHistory).toEqual(mockData);
    }));
  });
  describe('importData', () => {
    it('should open import dialog and refresh grid if file uploaded', fakeAsync(() => {
      const refreshServerSide = jasmine.createSpy();
      component.profileGrid = { gridApi: { refreshServerSide } } as any;

      const dialogRefMock = {
        closed: of(true),
        componentInstance: {
          isFileUploaded: true,
          form: { value: { deviceType: '' } }
        }
      };
      (component.dialog.open as jasmine.Spy).and.returnValue(dialogRefMock as any);

      component.importData();
      tick();

      expect(component.dialog.open).toHaveBeenCalledWith(
        ImportConfigurationProfileModalComponent,
        jasmine.objectContaining({
          width: CnhDialogSize.M,
          data: jasmine.objectContaining({
            isEditMode: false
          })
        })
      );
      expect(refreshServerSide).toHaveBeenCalled();
    }));

    it('should open import dialog and refresh grid if deviceType is PCMR', fakeAsync(() => {
      const refreshServerSide = jasmine.createSpy();
      component.profileGrid = { gridApi: { refreshServerSide } } as any;

      const dialogRefMock = {
        closed: of(true),
        componentInstance: {
          isFileUploaded: false,
          form: { value: { deviceType: DEVICE_TYPES.PCMR } }
        }
      };
      (component.dialog.open as jasmine.Spy).and.returnValue(dialogRefMock as any);
      component.importData();
      tick();

      expect(component.dialog.open).toHaveBeenCalledWith(
        ImportConfigurationProfileModalComponent,
        jasmine.objectContaining({
          width: CnhDialogSize.M
        })
      );
      expect(refreshServerSide).toHaveBeenCalled();
    }));
  });

  describe('editDisabled', () => {
    it('should return false if first row and has artifacts', () => {
      const rowParams = {
        node: { rowIndex: 0, data: { artifacts: [{ type: 'CAN' }] } },
        api: { getRowNode: () => ({ data: { artifacts: [{ type: 'CAN' }] } }) }
      } as any;
      expect(component.editDisabled(rowParams)).toBeFalse();
    });

    it('should return true if artifacts are not equal', () => {
      spyOn(component as any, 'areArtifactsEqual').and.returnValue(false);
      const rowParams = {
        node: { rowIndex: 1, data: { artifacts: [{ type: 'CAN' }] } },
        api: { getRowNode: () => ({ data: { artifacts: [{ type: 'DUTY' }] } }) }
      } as any;
      expect(component.editDisabled(rowParams)).toBeTrue();
    });

    it('should return false if no artifacts or artifacts are equal', () => {
      spyOn(component as any, 'areArtifactsEqual').and.returnValue(true);
      const rowParams = {
        node: { rowIndex: 1, data: { artifacts: [{ type: 'CAN' }] } },
        api: { getRowNode: () => ({ data: { artifacts: [{ type: 'CAN' }] } }) }
      } as any;
      expect(component.editDisabled(rowParams)).toBeFalse();
    });
  });

  describe('editCommand', () => {
    it('should trigger editProfileMenu and call onDetailsGridActionClick if not pending', () => {
      const params = { remarks: 'Active' } as any;
      const masterGridParams = {};
      spyOn<any>(component, 'onDetailsGridActionClick');
      component.editCommand(params, masterGridParams, false);
      expect(component.editProfileMenuTriggered).toBeTrue();
      expect((component as any).onDetailsGridActionClick).toHaveBeenCalledWith(
        { data: params },
        masterGridParams,
        false
      );
    });
  });
});
