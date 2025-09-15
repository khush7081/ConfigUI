import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ICellRendererParams } from 'ag-grid-community';
import { EmailCellRendererComponent } from './email-cell-renderer.component';

describe('EmailCellRendererComponent', () => {
  let component: EmailCellRendererComponent;
  let fixture: ComponentFixture<EmailCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EmailCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmailCellRendererComponent);
    component = fixture.componentInstance;
    component.value = {
      firstName: 'test',
      lastName: 'test',
      email: 'test@test.com'
    };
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
    component.agInit(<ICellRendererParams>{ value: { firstName: 'test name' } });
    expect(component.value.firstName).toBe('test name');
  });
});
