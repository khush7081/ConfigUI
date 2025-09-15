import { CalendarModule } from '@cnh/design-system/kit/components/calendar';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateFilterComponent } from './date-filter.component';
import { IDateFilterParams, IDateParams } from 'ag-grid-community';
import createSpy = jasmine.createSpy;
import { FormsModule } from '@angular/forms';

describe('DateFilterComponent', () => {
  let component: DateFilterComponent;
  let fixture: ComponentFixture<DateFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DateFilterComponent],
      imports: [CalendarModule, FormsModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DateFilterComponent);
    component = fixture.componentInstance;
    component['params'] = {
      onDateChanged: createSpy(),
      filterParams: {} as IDateFilterParams
    } as unknown as IDateParams;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set params on init', () => {
    component.agInit(<IDateParams>{});
    expect(component['params']).toBeTruthy();
  });

  it('should call onDateChanged method', () => {
    component.date = null;
    expect(component['params'].onDateChanged).toHaveBeenCalled();
  });

  it('should set date', () => {
    component.setDate(null);
    expect(component.getDate()).toBe(null);
  });
});
