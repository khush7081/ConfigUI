import { TestBed } from '@angular/core/testing';
import { PermissionsGuard } from './permissions.guard';
import createSpy = jasmine.createSpy;
import { Router } from '@angular/router';
import { PERMISSIONS } from '@constants/permissions';
import { PermissionsService } from '../../services/permission/permission.service';

describe('PermissionsGuard', () => {
  let guard: PermissionsGuard;

  const mockRouter = {
    navigate: createSpy()
  };

  const mockPermissionsService = {
    hasPermissions: (permissions: string[]) =>
      permissions.every(claim => [PERMISSIONS.CAN_PARAMETERS_READ].includes(claim))
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: PermissionsService, useValue: mockPermissionsService }
      ]
    });
    guard = TestBed.inject(PermissionsGuard);
  });

  it('should navigate to 404 page when user does not have permissions', () => {
    guard.canActivate({ data: { permissions: PERMISSIONS.CAN_PARAMETERS_CREATE } } as any);
    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should return true when user has permissions', () => {
    const hasPermissions = guard.canActivate({ data: { permissions: PERMISSIONS.CAN_PARAMETERS_READ } } as any);
    expect(hasPermissions).toBeTruthy();
  });
});
