import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterLeaveConfirmDialogComponent } from './router-leave-confirm-dialog.component';
import { CnhDialogModule, CnhDialogSize, DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DialogRef } from '@cnh/design-system';
import { IconsRegistry } from '@cnh/design-system/icons';
import createSpy = jasmine.createSpy;

describe('RouterLeaveConfirmDialogComponent', () => {
  let component: RouterLeaveConfirmDialogComponent;
  let fixture: ComponentFixture<RouterLeaveConfirmDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RouterLeaveConfirmDialogComponent],
      imports: [CnhDialogModule],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: {
            currentParamsType: 'test data'
          }
        },
        {
          provide: IconsRegistry,
          useValue: {
            registry: [],
            getIcon: createSpy()
          }
        },
        {
          provide: DialogRef,
          useValue: {
            config: {
              width: CnhDialogSize.M
            },
            close: createSpy()
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RouterLeaveConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
