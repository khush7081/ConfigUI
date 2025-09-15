import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ICellRendererParams } from 'ag-grid-community';
import { DateCellRendererComponent } from './date-cell-renderer.component';

describe('DateCellRendererComponent', () => {
  let component: DateCellRendererComponent;
  let fixture: ComponentFixture<DateCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DateCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DateCellRendererComponent);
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
    component.agInit(<ICellRendererParams>{ value: 123455 });
    expect(component.value).toBeTruthy();
  });
});
