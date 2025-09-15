import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderModule } from './layout/header/header.module';
import { PermissionsService } from './shared/services/permission/permission.service';
import { environment } from '../environments/environment';
import { AuthModule } from '@auth0/auth0-angular';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { TokenInterceptorService } from './shared/interceptors/token/token.interceptor';
import { HttpErrorInterceptor } from './shared/interceptors/error/error.interceptor';
import { UiKitModule } from './shared/ui/ui-kit/ui-kit.module';
import { SignalVisibilityService } from './modules/parameters/services/signal-visibility.service';
import { DirectivesModule } from './shared/directives/directives.module';
import { FeatureToggleService } from './shared/services/feature-toggle/feature-toggle.service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,
    HeaderModule,
    UiKitModule,
    AuthModule.forRoot({ ...environment.auth }),
    DirectivesModule
  ],
  providers: [
    PermissionsService,
    FeatureToggleService,
    SignalVisibilityService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenInterceptorService,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
