import { TooltipModule } from '@cnh/design-system/kit/components/tooltip';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputCellRendererComponent } from './input-cell-renderer.component';
import { InputCellRendererParams } from '@interfaces/cell-renderer.interface';
import { FormsModule } from '@angular/forms';

describe('InputCellRendererComponent', () => {
  let component: InputCellRendererComponent;
  let fixture: ComponentFixture<InputCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputCellRendererComponent],
      imports: [TooltipModule, FormsModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InputCellRendererComponent);
    component = fixture.componentInstance;
    component.options = {
      placeholder: 'Add',
      disabled: false
    };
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
    component.agInit(<InputCellRendererParams>{ options: { disabled: false } });
    expect(component.options.disabled).toBeFalsy();
  });
});
