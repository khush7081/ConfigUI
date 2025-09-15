import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivateCellRendererComponent } from './activate-cell-renderer.component';
import { ActivateCellRendererParams } from '@interfaces/cell-renderer.interface';
import createSpy = jasmine.createSpy;
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('ActivateCellRendererComponent', () => {
  let component: ActivateCellRendererComponent;
  let fixture: ComponentFixture<ActivateCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ActivateCellRendererComponent],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ActivateCellRendererComponent);
    component = fixture.componentInstance;
    component['params'] = {
      actions: { command: createSpy() },
      tooltip: {
        text: 'test'
      }
    } as any;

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
    component.agInit(<ActivateCellRendererParams>{
      data: { lastArtifactActivatedAt: '01.01.01' },
      options: { label: 'Activate', menuItems: {}, visible: false, disabled: () => true }
    });
    expect(component.options.visible).toBeFalsy();
  });

  it('should call command on click', () => {
    component.onClick(new Event('click'), 'Duty');
    expect(component['params'].actions.command).toHaveBeenCalled();
  });

  it('should not call command on button click', () => {
    component.options = { label: 'Activate', menuItems: [], visible: true, disabled: () => false };
    component.onClick(new Event('click'), 'ALL', true);

    expect(component['params'].actions.command).not.toHaveBeenCalled();
  });
});
