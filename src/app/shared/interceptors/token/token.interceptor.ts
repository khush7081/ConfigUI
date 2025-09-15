import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { forkJoin, Observable } from 'rxjs';
import { mergeMap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { PermissionsService } from '../../services/permission/permission.service';

@Injectable({
  providedIn: 'root'
})
export class TokenInterceptorService implements HttpInterceptor {
  constructor(private readonly authService: AuthService, private permissionsService: PermissionsService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return forkJoin([
      this.authService.getAccessTokenSilently({ audience: environment.auth.audience }),
      this.authService.getIdTokenClaims()
    ]).pipe(
      mergeMap(([token, idToken]) => {
        let newHeaders = req.headers;
        this.permissionsService.managePermissions(token);
        newHeaders = newHeaders
          .append('Access-Control-Allow-Origin', '*')
          .append('Authorization', `Bearer ${token}`)
          .append('id_token', `${idToken?.__raw}`);

        const authReq = req.clone({ headers: newHeaders });

        return next.handle(authReq).toPromise();
      })
    );
  }
}
