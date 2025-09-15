import { TestBed } from '@angular/core/testing';
import { PermissionsService } from './permission.service';
import { AuthService } from '@auth0/auth0-angular';
import { of } from 'rxjs';

describe('PermissionsService', () => {
  const mockAuthService = {
    getAccessTokenSilently: () => of('123.45')
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PermissionsService, { provide: AuthService, useValue: mockAuthService }]
    });
  });

  it('should parse JSON', () => {
    spyOn(window, 'decodeURIComponent').and.returnValue('test');
    const spy = spyOn(JSON, 'parse');
    const service = TestBed.inject(PermissionsService);
    service.getToken();
    expect(spy).toHaveBeenCalled();
  });

  it('should check hasPermission', () => {
    const service = TestBed.inject(PermissionsService);
    service['permissions'] = ['add'];

    expect(service.hasPermissions(['add'])).toBe(true);
  });
});
