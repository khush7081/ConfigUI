import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewParameterDialogComponent } from './view-parameter-dialog.component';
import { CnhDialogModule, CnhDialogSize, DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DialogRef } from '@cnh/design-system';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IconsRegistry } from '@cnh/design-system/icons';

describe('ViewParameterDialogComponent', () => {
  let component: ViewParameterDialogComponent;
  let fixture: ComponentFixture<ViewParameterDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ViewParameterDialogComponent],
      imports: [CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: {
            id: 1,
            name: 'Test'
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

    fixture = TestBed.createComponent(ViewParameterDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
