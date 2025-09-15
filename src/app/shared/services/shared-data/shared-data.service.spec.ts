import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { SharedDataService } from './shared-data.service';

describe('SharedDataService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SharedDataService]
    });
  });

  it('should contains initial data', () => {
    const service = TestBed.inject(SharedDataService);
    service.data$.subscribe(data => {
      expect(data).toBe('');
    });
  });
});
