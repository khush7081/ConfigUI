import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToggleButtonCellRendererComponent } from './toggle-button-cell-renderer.component';
import { ToggleButtonCellRendererParams } from '@interfaces/cell-renderer.interface';

describe('ToggleButtonCellRendererComponent', () => {
  let component: ToggleButtonCellRendererComponent;
  let fixture: ComponentFixture<ToggleButtonCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ToggleButtonCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ToggleButtonCellRendererComponent);
    component = fixture.componentInstance;
    component.primaryButton = {
      label: 'Add',
      command: () => {}
    };
    component.secondaryButton = {
      label: 'Add',
      command: () => {}
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false for refresh', () => {
    expect(component.refresh()).toBe(false);
    fixture.detectChanges();
  });

  it('should onClickPrimary call command', () => {
    const spy = spyOn(component.primaryButton, 'command');
    component.onClickPrimary(new Event('click'));
    expect(spy).toHaveBeenCalled();
  });

  it('should onClickSecondary call command', () => {
    const spy = spyOn(component.secondaryButton, 'command');
    component.onClickSecondary(new Event('click'));
    expect(spy).toHaveBeenCalled();
  });

  it('should primary button be hidden', () => {
    component.agInit(<ToggleButtonCellRendererParams>{
      node: {
        data: { id: 1 }
      },
      selectedItems: () => [{ id: 1 }],
      secondaryButton: {
        label: 'Add',
        command: () => {}
      }
    });
    expect(component.isPrimaryButtonVisible).toBeFalsy();
  });
});
