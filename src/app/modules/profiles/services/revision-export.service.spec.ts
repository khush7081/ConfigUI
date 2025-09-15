import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { RevisionExportService } from './revision-export.service';
import createSpy = jasmine.createSpy;
import { ProfilesService } from './profiles.service';
import { RevisionResponse } from './profiles.model';
import { of } from 'rxjs';

describe('RevisionExportService', () => {
  let httpTestingController: HttpTestingController;
  let revisionExportService: RevisionExportService;
  const mockProfilesService = {
    getConfigurationRevisions: createSpy().and.returnValue({ pipe: createSpy() })
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RevisionExportService, { provide: ProfilesService, useValue: mockProfilesService }]
    });
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  beforeEach(inject([RevisionExportService], (service: RevisionExportService) => {
    revisionExportService = service;
  }));

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should call getConfigRevisions method', () => {
    revisionExportService.getConfigRevisions('1');
    expect(mockProfilesService.getConfigurationRevisions).toHaveBeenCalled();
  });

  it('should handle multiple pages in getAllRevisionsbyId', () => {
    const mockResponse: RevisionResponse = {
      items: [
        {
          version: 1,
          createdAt: '',
          updatedAt: '',
          createdBy: { email: '', firstName: '', lastName: '' },
          updatedBy: { email: '', firstName: '', lastName: '' },
          artifacts: [],
          comment: '',
          lastArtifactActivatedAt: '',
          lastArtifactActivatedBy: { email: '', firstName: '', lastName: '' }
        }
      ],
      totalRecords: 20
    };
    mockProfilesService.getConfigurationRevisions.and.returnValues(
      of(mockResponse),
      of({ ...mockResponse, items: [] })
    );

    revisionExportService.getAllRevisionsbyId('1').subscribe(response => {
      expect(response.items.length).toBe(1);
    });
  });
});
