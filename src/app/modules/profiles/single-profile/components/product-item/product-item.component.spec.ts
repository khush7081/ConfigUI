import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { ProductItemComponent } from './product-item.component';
import { of } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ProfilesService } from '../../../services/profiles.service';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { CnhDialog } from '@cnh/design-system';
import createSpy = jasmine.createSpy;
import { UntypedFormGroup, UntypedFormControl } from '@angular/forms';
import { PRODUCT_ITEM_TYPES } from '@constants/general.constants';

describe('ProductItemComponent', () => {
  let component: ProductItemComponent;
  let fixture: ComponentFixture<ProductItemComponent>;
  const mockMessageService = {
    add: createSpy(),
    clear: createSpy()
  };
  const mockProfilesService = {
    getAssignmentEntities: createSpy().and.returnValue(of({ items: ['123456789'] })),
    getSearchAssignmentEntities: () => of(['123456789'])
  };
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of('save')
    }),
    closeAll: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, CnhDialogModule],
      declarations: [ProductItemComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: MessageService, useValue: mockMessageService },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: ProfilesService, useValue: mockProfilesService },
        { provide: CnhDialog, useValue: mockDialog }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductItemComponent);
    component = fixture.componentInstance;
    component.form = new UntypedFormGroup({
      assignmentEntities: new UntypedFormControl([
        { name: '123', type: 'TECH_TYPE', livestreamMode: false },
        { name: 'texh2', type: 'TECH_TYPE', livestreamMode: false }
      ])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call value change subscribe', () => {
    component.action = 'edit';
    let valueChangesSpy = spyOn(component.form.get('assignmentEntities')!.valueChanges, 'subscribe');
    component.ngOnInit();
    expect(valueChangesSpy).toHaveBeenCalled();
  });

  it('should remove item from from array', () => {
    const item = { name: '123', type: 'TECH_TYPE', livestreamMode: false };
    component.removeItem(item);
    expect(component.form.value.assignmentEntities.length === 1).toBeTrue();
  });

  it('should reassign inital selected items to form', () => {
    component.initSelectedProductItems = [
      { name: '123', type: 'TECH_TYPE', livestreamMode: false },
      { name: 'texh2', type: 'TECH_TYPE', livestreamMode: false }
    ];
    component.resetWarningMessage();
    expect(component.form.value.assignmentEntities.length === 2).toBeTrue();
  });

  it('should reset warning boolean on close', () => {
    component.closeWarningMessage();
    expect(component.isWarningMessageClosed).toBeTrue();
    expect(component.isWarningMessageVisible).toBeFalse();
  });

  it('should set warning message closed boolean on toggle', () => {
    component.hasActiveRevision = true;
    component.isWarningMessageClosed = false;
    component.initSelectedProductItems = [{ name: '123', type: 'TECH_TYPE', livestreamMode: true }];
    const item = { name: '123', type: 'TECH_TYPE', livestreamMode: false };
    component.onToggle(new Event(''), item);
    expect(component.isWarningMessageClosed).toBeFalse();
  });

  it('should set product type string', () => {
    component.type = PRODUCT_ITEM_TYPES.techType;
    expect(component.productType).toEqual('tech types');

    component.type = PRODUCT_ITEM_TYPES.vin;
    expect(component.productType).toEqual('VINs');
  });

  it('should set reassignment Warning Message', () => {
    const messgeForTechtype =
      'Activated profiles will be reassigned for newly added , and universal profiles will be assigned for tech types that were removed from the list.';
    component.type = PRODUCT_ITEM_TYPES.techType;
    expect(component.reassignmentWarningMessage).toEqual(messgeForTechtype);

    const messgeForVin =
      'Activated profiles will be reassigned for newly added , and universal profiles will be assigned for VINs that were removed from the list.';

    component.type = PRODUCT_ITEM_TYPES.vin;
    expect(component.reassignmentWarningMessage).toEqual(messgeForVin);
  });

  it('should get universal Profile Message', () => {
    component.type = PRODUCT_ITEM_TYPES.techType;
    const message = `Universal configuration will be assigned automatically to all tech types, that don't have a particular configuration. You cannot select/deselect tech types.`;

    expect(component.universalProfileMessage).toEqual(message);
  });

  it('should remove all items', () => {
    component.removeAllItem();
    expect(component.form.controls.assignmentEntities.value.length === 0).toBeTrue();
  });
});
