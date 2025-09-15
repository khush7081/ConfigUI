import { InputSearchModule } from '@cnh/design-system/kit/components/inputsearch';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AddExistingParametersDialogComponent } from './add-existing-parameters-dialog.component';
import { of } from 'rxjs';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SharedDataService } from '../../../services/shared-data/shared-data.service';
import createSpy = jasmine.createSpy;
import { ParametersService } from '../../../../modules/parameters/services/parameters.service';
import { DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { DialogRef } from '@cnh/design-system';
import { ColDef } from 'ag-grid-community';
import { Parameter } from '../../../../modules/parameters/services/parameters.models';
import { FormsModule } from '@angular/forms';
import { IconsRegistry } from '@cnh/design-system/icons';

describe('AddExistingCanParametersDialogComponent', () => {
  let component: AddExistingParametersDialogComponent;
  let fixture: ComponentFixture<AddExistingParametersDialogComponent>;

  const mockParametersService = {
    getCanTemplateParameters: createSpy().and.returnValue(of([])),
    getSignalTemplateParameters: createSpy().and.returnValue(of([]))
  };

  const mockSharedDataService = {
    data$: of('test'),
    unsubscribe: createSpy(),
    setData: createSpy()
  };

  const mockDialogRef = {
    close: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddExistingParametersDialogComponent],
      imports: [InputSearchModule, FormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        ChangeDetectorRef,
        { provide: ParametersService, useValue: mockParametersService },
        { provide: SharedDataService, useValue: mockSharedDataService },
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
            acceptLabel: 'Yes, I Confirm',
            message: 'test msg'
          }
        },
        { provide: DialogRef, useValue: mockDialogRef }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AddExistingParametersDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return selected items', () => {
    expect((<ColDef>component.canParamsGridConfig.columnDefs![8]).cellRendererParams.selectedItems()).toEqual([]);
    expect((<ColDef>component.signalParamsGridConfig.columnDefs![5]).cellRendererParams.selectedItems()).toEqual([]);
  });

  it('should save changes', () => {
    component.saveChanges();
    expect(component.searchModel).toEqual({});
  });

  describe('can params grid actions', () => {
    it('should add parameter', () => {
      (<ColDef>component.canParamsGridConfig.columnDefs![8]).cellRendererParams.primaryButton.command({
        params: { data: {} }
      });
      expect(component['parameters'].length).toBe(1);
    });

    it('should remove parameter', () => {
      component['parameters'] = [{ id: 1 }] as Parameter[];
      (<ColDef>component.canParamsGridConfig.columnDefs![8]).cellRendererParams.secondaryButton.command({
        params: { data: { id: 1 } }
      });
      expect(component['parameters'].length).toBe(0);
    });
  });

  describe('signal params grid actions', () => {
    it('should add parameter', () => {
      (<ColDef>component.signalParamsGridConfig.columnDefs![5]).cellRendererParams.primaryButton.command({
        params: { data: {} }
      });
      expect(component['parameters'].length).toBe(1);
    });

    it('should remove parameter', () => {
      component['parameters'] = [{ id: 1 }] as Parameter[];
      (<ColDef>component.signalParamsGridConfig.columnDefs![5]).cellRendererParams.secondaryButton.command({
        params: { data: { id: 1 } }
      });
      expect(component['parameters'].length).toBe(0);
    });
  });

  it('should observe search value modal', fakeAsync(() => {
    component['observeSearchValueModal']();
    component.searchValue = 'test';
    component.data.currentParamsType = 'CAN';
    tick(400);
    expect(component.searchModel).toEqual({
      condition: 'or',
      name: {
        filterType: 'text',
        type: 'contains',
        filter: 'test'
      },
      familyCode: {
        filterType: 'text',
        type: 'contains',
        filter: 'test'
      }
    });
  }));
});
