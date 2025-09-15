import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SplitButtonComponent } from './split-button.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { UiKitModule } from '../ui-kit';

describe('SplitButtonComponent', () => {
  let component: SplitButtonComponent;
  let fixture: ComponentFixture<SplitButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SplitButtonComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [UiKitModule]
    }).compileComponents();

    fixture = TestBed.createComponent(SplitButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
