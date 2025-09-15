import { TestBed } from '@angular/core/testing';
import { CanDeactivateGuard } from './deactivate.guard';
import createSpy = jasmine.createSpy;

describe('CanDeactivateGuard', () => {
  let guard: CanDeactivateGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(CanDeactivateGuard);
  });

  it('should call canDeactivate method', () => {
    const spy = createSpy();
    guard.canDeactivate({ canDeactivate: spy });
    expect(spy).toHaveBeenCalled();
  });

  it('canDeactivate method should return true', () => {
    expect(guard.canDeactivate({ canDeactivate: false } as any)).toBeTruthy();
  });
});
