import { HttpRequest } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { TokenInterceptorService } from './token.interceptor';
import createSpy = jasmine.createSpy;
import { AuthService } from '@auth0/auth0-angular';
import { of } from 'rxjs';
import { PermissionsService } from '../../services/permission/permission.service';

describe('TokenInterceptorService', () => {
  let interceptor: TokenInterceptorService;
  const mockAuthService = {
    getAccessTokenSilently: () => of([]),
    getIdTokenClaims: () => of([])
  };
  const mockPermissionsService = {
    managePermissions: createSpy()
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TokenInterceptorService,
        { provide: AuthService, useValue: mockAuthService },
        { provide: PermissionsService, useValue: mockPermissionsService }
      ]
    });
  });

  beforeEach(inject([TokenInterceptorService], (service: TokenInterceptorService) => {
    interceptor = service;
  }));

  afterEach(() => {});

  it('should call manage permissions', () => {
    const requestMock = new HttpRequest('GET', '/test');
    const next: any = {
      handle: createSpy().and.returnValue(of([]))
    };
    interceptor.intercept(requestMock, next).subscribe();
    expect(mockPermissionsService.managePermissions).toHaveBeenCalled();
  });
});
