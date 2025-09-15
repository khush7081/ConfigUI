import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LinkAction } from '@interfaces/cell-renderer.interface';
import { LinkButtonCellRendererComponent } from './link-button-cell-renderer.component';
import { TooltipModule } from '@cnh/design-system/kit/components/tooltip';
import createSpy = jasmine.createSpy;

describe('LinkButtonCellRendererComponent', () => {
  let component: LinkButtonCellRendererComponent;
  let fixture: ComponentFixture<LinkButtonCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LinkButtonCellRendererComponent],
      imports: [TooltipModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkButtonCellRendererComponent);
    component = fixture.componentInstance;
    component.actionItem = { tooltip: { text: 'testing' } } as LinkAction;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false for refresh', () => {
    expect(component.refresh()).toBe(false);
    fixture.detectChanges();
  });

  it('should onActionClick call command', () => {
    component.actionItem = { ...component.actionItem, command: createSpy('"actionItem command"') };
    component.onActionClick(new Event('click'), component.actionItem);
    expect(component.actionItem.command).toHaveBeenCalled();
  });

  it('should set params on init', () => {
    component.agInit(<LinkAction>{ value: 'testaction' });
    expect(component.actionItem).toBeTruthy();
  });
});
