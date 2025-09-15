import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LinkAction } from '@interfaces/cell-renderer.interface';
import { LinkCellRendererComponent } from './link-cell-renderer.component';
import createSpy = jasmine.createSpy;

describe('LinkCellRendererComponent', () => {
  let component: LinkCellRendererComponent;
  let fixture: ComponentFixture<LinkCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LinkCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkCellRendererComponent);
    component = fixture.componentInstance;
    component.actionItem = { iconName: 'link-2', tooltip: { text: 'testing' } } as LinkAction;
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
