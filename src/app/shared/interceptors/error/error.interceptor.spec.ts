import { inject, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MessageService } from '@cnh/design-system/api';
import { HttpErrorInterceptor } from './error.interceptor';
import createSpy = jasmine.createSpy;
import { of } from 'rxjs';
import { HttpEvent, HttpRequest } from '@angular/common/http';

describe('HttpErrorInterceptor', () => {
  let interceptor: HttpErrorInterceptor;
  const mockMessageService = {
    add: createSpy()
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HttpErrorInterceptor, { provide: MessageService, useValue: mockMessageService }]
    });
  });

  beforeEach(inject([HttpErrorInterceptor], (service: HttpErrorInterceptor) => {
    interceptor = service;
  }));

  it('should show error message for error object', () => {
    interceptor['errorHandler']({
      error: {
        status: 400,
        error: "The configuration with the name 'Test' already exists",
        errors: [],
        timestamp: 1659304734,
        path: '/configurations/b44a8a78 -5c38-4f0e-b92e-00a94922bfa7',
        message: 'Test message'
      }
    });
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should show error message for error string', () => {
    interceptor['errorHandler']({
      error: "The configuration with the name 'Test' already exists"
    });
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should return the observable if there is no error', () => {
    const request = new HttpRequest('GET', 'https://example.com');
    const next = { handle: createSpy().and.returnValue(of({} as HttpEvent<any>)) };

    interceptor.intercept(request, next).subscribe(response => {
      expect(response).toBeDefined();
    });
  });
});
