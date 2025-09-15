// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { HasPermissionDirective } from './permission';
// import { AuthService } from '@auth0/auth0-angular';
// import { of } from 'rxjs';
// import { PermissionsService } from '../../services/permission/permission.service';
// import createSpy = jasmine.createSpy;
// import { NO_ERRORS_SCHEMA, TemplateRef, ViewContainerRef } from '@angular/core';

// describe('HasPermissionDirective', () => {
//   let fixture: ComponentFixture<HasPermissionDirective>;
//   let component: HasPermissionDirective;

//   const mockPermissionService = {
//     onPermissionFetched: createSpy().and.returnValue(of({})),
//     hasPermissions: () => true,
//     getToken: createSpy()
//   };
//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       declarations: [HasPermissionDirective],

//       providers: [ { provide: PermissionsService, useValue: mockPermissionService },],
//       schemas: [NO_ERRORS_SCHEMA] // To ignore unknown elements in tests
//     });

//     fixture = TestBed.createComponent(HasPermissionDirective);
//     component = fixture.componentInstance;

//   it('should call oninit', () => {
//     const directive = new HasPermissionDirective(
//       TestBed.inject(TemplateRef),
//       TestBed.inject(ViewContainerRef),
//       mockPermissionService
//     );
//     expect(directive).toBeTruthy();

//     // spyOn(window, 'decodeURIComponent').and.returnValue('test');
//     // const spy = spyOn(JSON, 'parse');
//     // const service = TestBed.inject(PermissionsService);
//     // service.getToken();
//     expect(mockPermissionService.onPermissionFetched).toHaveBeenCalled();
//   });

//   it('should check hasPermission', () => {
//     const service = TestBed.inject(PermissionsService);
//     service['permissions'] = ['add'];

//     expect(service.hasPermissions(['add'])).toBe(true);
//   });
// });
