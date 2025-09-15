import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { PermissionsService } from '../../shared/services/permission/permission.service';

@Component({
  selector: 'cpm-login-page',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginPage implements OnDestroy {
  constructor(public auth: AuthService, private permissionsService: PermissionsService, private router: Router) {}

  private authSubscription: Subscription | undefined;

  public login(): void {
    this.authSubscription = this.auth.loginWithPopup().subscribe(() => {
      this.permissionsService.getToken();
      this.router.navigate(['/parameters']);
    });
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }
}
