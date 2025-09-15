import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MenuItem } from '@cnh/design-system/api';
import { HEADER_NAV_LINKS } from '@constants/general.constants';
import { AuthService } from '@auth0/auth0-angular';
import { User } from '@auth0/auth0-spa-js';
import { SignalVisibilityService } from '../../modules/parameters/services/signal-visibility.service';

@Component({
  selector: 'cpm-header',
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent implements OnInit {
  public navLinks: MenuItem[] = HEADER_NAV_LINKS;

  constructor(
    public auth: AuthService,
    private cd: ChangeDetectorRef,
    private signalVisibilityService: SignalVisibilityService
  ) {}
  public user: User | null | undefined = {};
  public userPanelItems: MenuItem[] = [
    {
      label: 'Log out',
      command: () => {
        this.logout();
      }
    }
  ];

  ngOnInit(): void {
    this.setUserData();
  }

  private logout(): void {
    this.auth.logout({ returnTo: window.location.origin, federated: true });
  }

  // TODO only for development reasons (we no need have Super Signals on prod/stage environments
  private enableSuperSignals(): void {
    this.signalVisibilityService.toggleSignalVisibility();
  }

  private setUserData(): void {
    this.auth.user$.subscribe(user => {
      this.user = user;
      this.cd.detectChanges();
    });
  }
}
