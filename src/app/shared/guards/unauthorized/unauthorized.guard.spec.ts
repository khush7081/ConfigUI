import { TestBed } from '@angular/core/testing';
import { AuthService } from '@auth0/auth0-angular';
import { Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { UnauthorizedGuard } from './unautorized.guard';
import createSpy = jasmine.createSpy;

describe('UnauthorizedGuard', () => {
  const mockAuthService = {
    isAuthenticated$: of(true)
  };
  const mockRouter = {
    navigate: createSpy()
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UnauthorizedGuard,
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter }
      ]
    });
  });

  it('should navigate to parameters when user is logged in', () => {
    const guard = TestBed.inject(UnauthorizedGuard);
    (<Observable<boolean>>guard.canActivate()).subscribe(() => {
      expect(mockRouter.navigate).toHaveBeenCalled();
    });
  });
});
