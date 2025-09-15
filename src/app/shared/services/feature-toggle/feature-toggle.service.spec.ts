import { TestBed } from '@angular/core/testing';
import { FeatureToggleService } from './feature-toggle.service';

describe('FeatureToggleService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FeatureToggleService]
    });
  });

  it('should return if toggleOff', () => {
    const service = TestBed.inject(FeatureToggleService);
    expect(service.toggleOff('PROFILES', 'TELEMETRY')).toBe(true);
  });
});
