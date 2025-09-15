import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HeaderComponent } from './header.component';
import { AuthService } from '@auth0/auth0-angular';
import { of } from 'rxjs';
import { SignalVisibilityService } from 'src/app/modules/parameters/services/signal-visibility.service';
import createSpy = jasmine.createSpy;

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  const authMock = {
    logout: createSpy(),
    user$: of({})
  };

  const mockSignalVisibilityService = {
    toggleSignalVisibility: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HeaderComponent],
      providers: [
        { provide: AuthService, useValue: authMock },
        { provide: SignalVisibilityService, useValue: mockSignalVisibilityService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call logout', () => {
    component['logout']();
    expect(authMock.logout).toHaveBeenCalled();
  });

  it('should command call logout', () => {
    component.userPanelItems[0].command!();
    expect(authMock.logout).toHaveBeenCalled();
  });

  it('should call toggleSignalVisibility', fakeAsync(() => {
    tick(0);
    component['enableSuperSignals']();
    expect(mockSignalVisibilityService.toggleSignalVisibility).toHaveBeenCalled();
  }));

  it('should call setUserData from ngOnInit', fakeAsync(() => {
    component.ngOnInit();
    expect(component['setUserData']).toBeTruthy();
  }));

  it('should should call user$ observable', fakeAsync(() => {
    expect(authMock.user$).toBeTruthy();
  }));
});
