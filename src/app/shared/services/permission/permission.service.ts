import { Inject, Injectable, OnDestroy } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { environment } from '../../../../environments/environment';
import { Subject, Subscription } from 'rxjs';
import { PERMISSIONS } from '@constants/permissions';

@Injectable({
  providedIn: 'root'
})
export class PermissionsService implements OnDestroy {
  constructor(@Inject(AuthService) private auth: AuthService) {}
  public onPermissionFetched: Subject<void> = new Subject<void>();

  private authSubscription: Subscription | undefined;
  private permissions: string[] = [];

  public getToken(): void {
    this.authSubscription = this.auth
      .getAccessTokenSilently({
        audience: environment.auth.audience
      })
      .subscribe(token => {
        this.managePermissions(token);
      });
  }

  public managePermissions(token: string): void {
    const tokenData = this.parseJwt(token);
    if (tokenData) {
      //TODO released only CM1X device
      this.permissions = [...tokenData.permissions, PERMISSIONS.CM1X];
      this.onPermissionFetched.next();
    }
  }

  public hasPermissions(permissions: string[]): boolean {
    return permissions.every(claim => this.permissions.includes(claim));
  }

  private parseJwt(token: string) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );

    return JSON.parse(jsonPayload);
  }

  ngOnDestroy(): void {
    if (this.authSubscription !== undefined) {
      this.authSubscription.unsubscribe();
    }
  }
}
