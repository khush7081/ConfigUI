import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { MessageService } from '@cnh/design-system/api';
import { getMessageDisplayTime } from '../../../utils/utils';
import { SharedDataService } from '../../services/shared-data/shared-data.service';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(private messageService: MessageService, private sharedDataService: SharedDataService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(catchError(error => this.errorHandler(error)));
  }

  private errorHandler(error: any): Observable<HttpEvent<any>> {
    this.renderErrors(error);
    this.sharedDataService.setErrorStatus(true);
    return throwError(error);
  }

  private renderErrors(error: any): void {
    const errorMessages: string[] = this.parseErrorMessages(error);

    if (Array.isArray(errorMessages) && errorMessages.length > 0) {
      for (const element of errorMessages) {
        this.showError(`${error.status || error.code}: ${element}`);
      }
    }
  }

  private parseErrorMessages(error: any): string[] {
    const errorMessages: string[] = [];
    if (error && typeof error.error === 'object') {
      const errorObj = error.error;

      if (!!errorObj.error && !!errorObj.status) {
        errorMessages.push(`${errorObj.error}`);
      }

      if (errorObj.message) {
        errorMessages.push(`${errorObj.message}`);
      }

      if (!!errorObj.errors && !!errorObj.status) {
        errorMessages.push(`${errorObj.errors}`);
      }
    }

    if (error && typeof error.error === 'string' && error.error !== '') {
      errorMessages.push(error.statusText);
    }

    return errorMessages;
  }

  private showError(summary: string): void {
    this.messageService.add({
      key: 'http-error-message',
      severity: 'error',
      life: getMessageDisplayTime(summary),
      summary
    });
  }
}
