import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParametersPage } from './parameters.page';
import { Router } from '@angular/router';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ParametersPage', () => {
  let component: ParametersPage;
  let fixture: ComponentFixture<ParametersPage>;
  const routerMock = {
    navigate: createSpy('navigate'),
    url: '/parameters/signal'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: Router, useValue: routerMock }],
      declarations: [ParametersPage]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ParametersPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call navigate router method', () => {
    component.onChange({ originalEvent: new PointerEvent('click'), index: 1 });
    expect(routerMock.navigate).toHaveBeenCalledOnceWith(['/parameters/signal']);
  });

  it('should set active tab index', () => {
    component['setActiveTab']();
    expect(component.activeTabIndex).toBe(1);
  });

  it('should return searchValue', () => {
    expect(component.searchValue).toBe(component['searchValue']);
  });
});
