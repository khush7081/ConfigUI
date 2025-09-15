import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputNumberCellEditorComponent } from './input-number-cell-editor.component';
import { ICellEditorParams } from 'ag-grid-community';
import { FormsModule } from '@angular/forms';

describe('InputNumberCellEditorComponent', () => {
  let component: InputNumberCellEditorComponent;
  let fixture: ComponentFixture<InputNumberCellEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputNumberCellEditorComponent],
      imports: [FormsModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InputNumberCellEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return value', () => {
    component.value = 1;
    expect(component.getValue()).toBe(1);
  });

  it('should set params on init', () => {
    component.agInit(<ICellEditorParams>{ value: 1 });
    expect(component.value).toBe(1);
  });
});
