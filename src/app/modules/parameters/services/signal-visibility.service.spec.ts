import { TestBed } from '@angular/core/testing';
import { SignalVisibilityService } from './signal-visibility.service';
import { AuthService } from '@auth0/auth0-angular';
import { of } from 'rxjs';

describe('SignalVisibilityService', () => {
  const mockAuthService = {
    getAccessTokenSilently: () => of('123.45')
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SignalVisibilityService, { provide: AuthService, useValue: mockAuthService }]
    });
  });

  it('should toggle Signal Visibility', () => {
    const service = TestBed.inject(SignalVisibilityService);
    service.toggleSignalVisibility();

    expect(service['visibility']).toBe(true);
  });

  it('should return the initial signal visibility as false', done => {
    const service = TestBed.inject(SignalVisibilityService);
    service.signalVisibility.subscribe(visibility => {
      expect(visibility).toBe(false);
      done();
    });
  });
});
