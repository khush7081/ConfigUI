import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxCellRendererComponent } from './checkbox-cell-renderer.component';
import { CheckboxCellRendererParams, CheckboxChangeEvent } from '@interfaces/cell-renderer.interface';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CheckboxCellRendererComponent', () => {
  let component: CheckboxCellRendererComponent;
  let fixture: ComponentFixture<CheckboxCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckboxCellRendererComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckboxCellRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false for refresh', () => {
    expect(component.refresh()).toBeTruthy();
    fixture.detectChanges();
  });

  it('should set params on init', () => {
    component.agInit(<CheckboxCellRendererParams>{ tooltip: () => 'test', disabled: () => true });
    expect(component.disabled).toBeTruthy();
  });

  it('should call setDataValue on change', () => {
    component.agInit(<CheckboxCellRendererParams>(<unknown>{
      node: { setDataValue: createSpy() },
      column: { getColId: createSpy().and.returnValue('1') },
      disabled: () => true,
      tooltip: () => 'test',
      command: createSpy().and.returnValue(Promise.resolve())
    }));
    component.onChange(<CheckboxChangeEvent>{});
    expect(component['params']!.node.setDataValue).toHaveBeenCalled();
  });
});
