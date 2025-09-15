import { ProgressSpinnerModule } from '@cnh/design-system/kit/components/progressspinner';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadingOverlayComponent } from './loading-overlay.component';
import { ILoadingOverlayParams } from 'ag-grid-community';

describe('LoadingOverlayComponent', () => {
  let component: LoadingOverlayComponent;
  let fixture: ComponentFixture<LoadingOverlayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoadingOverlayComponent],
      imports: [ProgressSpinnerModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadingOverlayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set parans on init', () => {
    component.agInit(<ILoadingOverlayParams>{});
    expect(component.params).toEqual({} as ILoadingOverlayParams);
  });
});
