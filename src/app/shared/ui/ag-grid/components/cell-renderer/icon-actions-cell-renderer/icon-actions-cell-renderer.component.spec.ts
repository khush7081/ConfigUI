import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconActionsCellRendererComponent } from './icon-actions-cell-renderer.component';
import { IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import createSpy = jasmine.createSpy;

describe('IconActionsCellRendererComponent', () => {
  let component: IconActionsCellRendererComponent;
  let fixture: ComponentFixture<IconActionsCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IconActionsCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IconActionsCellRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false for refresh', () => {
    expect(component.refresh()).toBe(false);
    fixture.detectChanges();
  });

  it('should set actionItems on init', () => {
    component.agInit(<IconActionsCellRendererParams>(<unknown>{
      actions: [
        {
          iconName: 'trash-2',
          isHidden: () => true
        }
      ]
    }));
    expect(component.actionItems).toEqual([]);
  });

  it('should onActionClick call command', () => {
    const spy = createSpy();
    component.onActionClick(new Event('click'), {
      iconName: 'eye',
      command: spy,
      tooltip: {
        text: 'test'
      }
    });
    expect(spy).toHaveBeenCalled();
  });
});
