import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ExpandButtonStatusBarComponent } from './expand-button-status-bar.component';
import { StatusBarExpandButtonParams } from '@interfaces/status-bar.interface';
import createSpy = jasmine.createSpy;

describe('ExpandButtonStatusBarComponent', () => {
  let component: ExpandButtonStatusBarComponent;
  let fixture: ComponentFixture<ExpandButtonStatusBarComponent>;
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExpandButtonStatusBarComponent],
      providers: [{ provide: ChangeDetectorRef, useValue: mockChangeDetectorRef }]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpandButtonStatusBarComponent);
    component = fixture.componentInstance;
    component.showMoreButton = {
      command: () => {}
    };
    component.showLessButton = {
      command: () => {}
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should showMore call command', () => {
    const spy = spyOn(component.showMoreButton, 'command');
    component.showMore(new Event('click'));
    expect(spy).toHaveBeenCalled();
  });

  it('should showLess call command', () => {
    const spy = spyOn(component.showLessButton, 'command');
    component.showLess(new Event('click'));
    expect(spy).toHaveBeenCalled();
  });

  it('should set showMoreButton on init', () => {
    component.agInit(<StatusBarExpandButtonParams>{
      showMoreButton: {
        command: () => {}
      }
    });
    expect(component.showMoreButton).toBeTruthy();
  });

  it('should hide', () => {
    component.hide();
    expect(component.isStatusBarVisible).toBeFalsy();
  });
});
