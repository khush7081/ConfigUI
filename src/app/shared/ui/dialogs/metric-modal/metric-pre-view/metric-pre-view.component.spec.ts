import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MetricPreViewComponent } from './metric-pre-view.component';
import { UntypedFormArray } from '@angular/forms';

describe('MetricPreViewComponent', () => {
  let component: MetricPreViewComponent;
  let fixture: ComponentFixture<MetricPreViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MetricPreViewComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MetricPreViewComponent);
    component = fixture.componentInstance;
    component.formArray = new UntypedFormArray([]);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should handle empty formArray without crashing', () => {
    component.formArray = new UntypedFormArray([]);
    fixture.detectChanges();
    component.ngOnInit();

    expect(component.parameterfamilyCode).toBe('');
  });
});
