import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivateCellRendererParams } from '@interfaces/cell-renderer.interface';

import { DbcStatusCellRendererComponent } from './dbc-status-cell-renderer.component';

describe('DbcStatusCellRendererComponent', () => {
  let component: DbcStatusCellRendererComponent;
  let fixture: ComponentFixture<DbcStatusCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DbcStatusCellRendererComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DbcStatusCellRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true for refresh', () => {
    expect(component.refresh()).toBeTruthy();
    fixture.detectChanges();
  });

  it('should set params on init', () => {
    component.agInit(<ActivateCellRendererParams>{ value: 'Success' });
    expect(component.status).toBe('Success');
  });
});
