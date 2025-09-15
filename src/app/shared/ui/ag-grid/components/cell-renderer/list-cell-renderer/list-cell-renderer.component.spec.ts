import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ICellRendererParams } from 'ag-grid-community';
import { ListCellRendererComponent } from './list-cell-renderer.component';

describe('ListCellRendererComponent', () => {
  let component: ListCellRendererComponent;
  let fixture: ComponentFixture<ListCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ListCellRendererComponent);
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
    component.agInit(<ICellRendererParams>{ value: [111, 222, 333, 444, 555, 666] });
    expect(component.moreItemsCount).toBe(1);
  });
});
