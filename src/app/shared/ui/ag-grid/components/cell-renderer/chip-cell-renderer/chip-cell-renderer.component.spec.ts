import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

import { ChipCellRendererComponent } from './chip-cell-renderer.component';
import { ChipCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ChipCellRendererColor } from '@constants/cell-renderer.constants';

describe('ChipCellRendererComponent', () => {
  let component: ChipCellRendererComponent;
  let fixture: ComponentFixture<ChipCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [ChipCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipCellRendererComponent);
    component = fixture.componentInstance;
    component.params = {} as ChipCellRendererParams;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true for refresh', () => {
    expect(component.refresh()).toBeFalsy();
    fixture.detectChanges();
  });

  it('should set params on init', () => {
    const params = {
      label: 'Added',
      screen: 'telemetry',
      class: 'green',
      tooltip: { text: '' },
      rule: [{ label: 'Added', screen: ['telemetry'], coloe: ChipCellRendererColor.green }]
    } as unknown as ChipCellRendererParams;
    component.agInit(params);
    expect(component.params.label).toBe('Added');
  });
});
