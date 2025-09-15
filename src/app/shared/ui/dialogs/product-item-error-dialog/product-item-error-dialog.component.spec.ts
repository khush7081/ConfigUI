import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductItemErrorDialogComponent } from './product-item-error-dialog.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@cnh/design-system';
import createSpy = jasmine.createSpy;
describe('ProductItemErrorDialogComponent', () => {
  let component: ProductItemErrorDialogComponent;
  let fixture: ComponentFixture<ProductItemErrorDialogComponent>;

  const mockDialogRef = {
    close: createSpy()
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductItemErrorDialogComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: DialogRef, useValue: mockDialogRef },
        {
          provide: DIALOG_DATA,
          useValue: {
            header: 'Test',
            data: {
              notFoundErrorList: [
                {
                  name: '510257000',
                  message: 'TECH_TYPE configuration not found',
                  configurationId: '1',
                  configurationName: 'point1'
                }
              ],
              alreadyExistsErrorList: [
                { name: '510258000', message: 'TECH_TYPE not found', configurationId: '1', configurationName: 'point1' }
              ],
              conflictErrorList: [
                {
                  entity: 'KTNKA617A00001067',
                  configurationName: 'mock profile',
                  configurationId: 'd3ba19f8-a5a8-46a6-9025-171c4e7e6d32',
                  conflicts: ['696004762', 'SFM TRACTOR', '696004042']
                }
              ]
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductItemErrorDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize grid coldef with ConflictExistErrorList Columns', () => {
    component.data.data.notFoundErrorList = [];
    component.data.data.alreadyExistsErrorList = [];
    component.initGridColumns();
    expect(component.gridConfig.columnDefs?.length! > 2).toBeTrue();
  });

  it('should initialize message with vind not found', () => {
    component.data.data.alreadyExistsErrorList = [];
    component.updatePopupMessage();
    expect(component.headerMessage).toEqual('VIN(s) Not Found');
  });

  it('should initialize message with config already exists', () => {
    component.data.data.notFoundErrorList = [];
    component.updatePopupMessage();
    expect(component.headerMessage).toEqual('Configurations Already Exists');
  });
});
