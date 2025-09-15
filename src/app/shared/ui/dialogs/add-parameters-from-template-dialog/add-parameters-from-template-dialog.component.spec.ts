import { SharedModule } from './../../shared.module';
import { DropdownModule } from '@cnh/design-system/kit/components/dropdown';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddParametersFromTemplateDialogComponent } from './add-parameters-from-template-dialog.component';
import { of } from 'rxjs';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import createSpy = jasmine.createSpy;
import { ParametersService } from '../../../../modules/parameters/services/parameters.service';
import { DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DialogRef } from '@cnh/design-system';

describe('AddParametersFromTemplateDialogComponent', () => {
  let component: AddParametersFromTemplateDialogComponent;
  let fixture: ComponentFixture<AddParametersFromTemplateDialogComponent>;

  const mockParametersService = {
    getCanTemplateParameters: createSpy().and.returnValue(
      of({ items: [{ id: 1, name: 'test', type: 'CAN', description: 'test' }], totalRecords: 1 })
    ),
    getSignalTemplateParameters: createSpy().and.returnValue(of({ items: [] })),
    getTemplateParameterByTemplateId: createSpy().and.returnValue(of([{ id: 1 }]))
  };

  const mockDialogRef = {
    close: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddParametersFromTemplateDialogComponent],
      imports: [DropdownModule, SharedModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        ChangeDetectorRef,
        { provide: ParametersService, useValue: mockParametersService },
        { provide: DialogRef, useValue: mockDialogRef },
        {
          provide: DIALOG_DATA,
          useValue: {
            currentParams: {
              type: 'canParameters',
              name: 'CAN',
              value: 'CAN'
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AddParametersFromTemplateDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('set selected rows', () => {
    component['onSelectionChanged']({ api: { getSelectedRows: createSpy().and.returnValue([{ id: 1 }]) } } as any);
    expect(component.selectedParameters.length).toBe(1);
  });

  it('should close dialog', () => {
    component.addParameters();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });

  it('should show template detail on template selection change', () => {
    component.onTemplateSelectionChange({
      value: {
        description: 'test',
        id: 1,
        name: 'test',
        type: 'CAN'
      }
    });
    expect(component.showTemplateDetail).toBe(true);
  });

  it('should get single templates', () => {
    component['getTemplates']();

    expect(component.templateNameOptions.length > 0).toBe(true);
  });

  it('should get multiple templates', () => {
    mockParametersService.getCanTemplateParameters = createSpy().and.returnValue(
      of({
        items: [
          { id: 1, name: 'test', type: 'CAN', description: 'test' },
          { id: 2, name: 'test2', type: 'Signal', description: 'test' }
        ],
        totalRecords: 2
      })
    );
    component.data.currentParams.value = 'signalParameters';
    component['getTemplates']();

    expect(component.templateNameOptions.length > 0).toBe(true);
  });
});
