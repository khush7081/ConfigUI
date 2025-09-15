import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CopyDialogComponent } from './copy-dialog.component';
import { CnhDialogModule, CnhDialogSize, DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DialogRef } from '@cnh/design-system';
import createSpy = jasmine.createSpy;
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IconsRegistry } from '@cnh/design-system/icons';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';
import { MessageService } from 'primeng/api';

describe('CopyDialogComponent', () => {
  let component: CopyDialogComponent;
  let fixture: ComponentFixture<CopyDialogComponent>;

  const mockDialogRef = {
    config: {
      width: CnhDialogSize.M
    },
    close: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CopyDialogComponent],
      imports: [CnhDialogModule, CommonModule, ReactiveFormsModule, HttpClientTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: DialogRef, useValue: mockDialogRef },
        {
          provide: IconsRegistry,
          useValue: {
            registry: [],
            getIcon: createSpy()
          }
        },
        {
          provide: DIALOG_DATA,
          useValue: {
            header: 'Test',
            inputValue: 'Copy of test',
            inputLabel: 'Parameter name'
          }
        },
        ProfilesService,
        MessageService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CopyDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close dialog', () => {
    component.form.controls.inputValue.setValue('test');
    component.copy();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });
});
