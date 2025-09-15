import { DropdownModule } from '@cnh/design-system/kit/components/dropdown';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DropdownCellRendererComponent } from './dropdown-cell-renderer.component';
import { DropdownCellRendererParams } from '@interfaces/cell-renderer.interface';
import { DropdownChangeEvent } from '@interfaces/grid.interface';
import createSpy = jasmine.createSpy;
import { FormsModule } from '@angular/forms';

describe('DropdownCellRendererComponent', () => {
  let component: DropdownCellRendererComponent;
  let fixture: ComponentFixture<DropdownCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DropdownCellRendererComponent],
      imports: [DropdownModule, FormsModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DropdownCellRendererComponent);
    component = fixture.componentInstance;
    component.action = {
      placeholder: 'Add',
      options: []
    };
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return true for refresh', () => {
    expect(component.refresh()).toBeTruthy();
    fixture.detectChanges();
  });

  it('should set params on init', () => {
    component.agInit(<DropdownCellRendererParams>{ dropdown: { disabled: false } });
    expect(component.action.disabled).toBeFalsy();
  });

  it('should call setDataValue on change', () => {
    component.agInit(<DropdownCellRendererParams>(<unknown>{
      node: { setDataValue: createSpy() },
      column: { getColId: createSpy() }
    }));
    component.onChange(<DropdownChangeEvent>{});
    expect(component['params']!.node.setDataValue).toHaveBeenCalled();
  });
});
