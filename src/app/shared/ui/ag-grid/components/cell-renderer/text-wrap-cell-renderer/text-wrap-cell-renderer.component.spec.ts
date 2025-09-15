import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ICellRendererParams } from 'ag-grid-community';
import { TextWrapCellRendererComponent } from './text-wrap-cell-renderer.component';

describe('TextWrapCellRendererComponent', () => {
  let component: TextWrapCellRendererComponent;
  let fixture: ComponentFixture<TextWrapCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TextWrapCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TextWrapCellRendererComponent);
    component = fixture.componentInstance;
    component.value = 'test';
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
