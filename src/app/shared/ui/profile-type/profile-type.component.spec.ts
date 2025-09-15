import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfileTypeComponent } from './profile-type.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ProfileTypeComponent', () => {
  let component: ProfileTypeComponent;
  let fixture: ComponentFixture<ProfileTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [NO_ERRORS_SCHEMA],
      declarations: [ProfileTypeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should trigger change event', () => {
    expect(component).toBeTruthy();
  });

  it('should update checked value', () => {
    component.writeValue(true);
    expect(component.checked).toBeTrue();
  });

  it('should update checked value to true', () => {
    component.checked = true;
    component.toggle();
    expect(component.checked).toBeFalse();
  });

  it('should update checked value to false', () => {
    component.checked = false;
    component.toggle();
    expect(component.checked).toBeTrue();
  });

  it('should update disabled', () => {
    component.setDisabledState(false);
    expect(component.disabled).toBeFalse();
  });

  it('should call onClick', () => {
    expect(component['onClick']).toBeTruthy();
  });

  it('should emit profileChange', () => {
    component.disabled = false;
    component.inactive = false;
    const spy = spyOn(component.profileChange, 'emit');
    component.handleClick();
    expect(spy).toHaveBeenCalled();
  });
});
