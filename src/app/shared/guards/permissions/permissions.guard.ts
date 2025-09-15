import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { PermissionsService } from '../../services/permission/permission.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionsGuard implements CanActivate {
  constructor(private router: Router, private permissionsService: PermissionsService) {}

  public canActivate(route: ActivatedRouteSnapshot): Promise<boolean> | boolean {
    return this.permissionsService.hasPermissions([route.data.permissions]) || this.router.navigate(['/not-found']);
  }
}
