import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconsRegistry } from '@cnh/design-system/icons';
import { ConfirmationDialogComponent } from './confirmation-dialog.component';
import { CnhDialogModule, CnhDialogSize, DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DialogRef } from '@cnh/design-system';
import createSpy = jasmine.createSpy;

describe('ConfirmationDialogComponent', () => {
  let component: ConfirmationDialogComponent;
  let fixture: ComponentFixture<ConfirmationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfirmationDialogComponent],
      imports: [CnhDialogModule],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: {
            currentParamsType: 'CAN'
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

    fixture = TestBed.createComponent(ConfirmationDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
