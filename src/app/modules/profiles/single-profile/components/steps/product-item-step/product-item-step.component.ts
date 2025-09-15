import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { ProductType } from '@interfaces/general.interface';
import { InputSwitchOnChangeEvent } from 'primeng/inputswitch';
import { Items } from 'src/app/modules/profiles/services/profiles.model';
import { ConfirmationDialogComponent } from 'src/app/shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { getMessageDisplayTime } from 'src/app/utils/utils';
import { ImportAssignmentEntitiesModalComponent } from '../../import/import-assignment-entities/import-assignment-entities-modal.component';
import { MessageService } from 'primeng/api';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';
import { takeUntil } from 'rxjs/operators';
import { ProductItemErrorDialogComponent } from 'src/app/shared/ui/dialogs/product-item-error-dialog/product-item-error-dialog.component';
import { Subject } from 'rxjs';
import { PRODUCT_ITEM_TYPES } from '@constants/general.constants';
import { DEVICE_TYPES } from '@constants/profiles.constants';

@Component({
  selector: 'cpm-product-item-step',
  templateUrl: './product-item-step.component.html',
  styleUrls: ['./product-item-step.component.scss', '../../../create/create-profile-page.component.scss'],
  interpolation: ['{{#', '!}}']
})
export class ProductItemStepComponent {
  @Input() generalInfoForm!: UntypedFormGroup;
  @Input() form!: UntypedFormGroup;
  @Output() public conflictPopupAccepted: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() public searchByChange: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Input() searchBy!: boolean;
  public searchItems: string = '';
  private unsubscribeAll: Subject<void> = new Subject();

  get inputSearchPlaceHolder(): string {
    return 'Enter one or more comma separated ' + (this.searchBy ? 'VINs' : 'tech types');
  }

  get selectedProductType(): string {
    return this.searchBy ? PRODUCT_ITEM_TYPES.vin : PRODUCT_ITEM_TYPES.techType;
  }

  get isPCMXOrPCMRDevice(): boolean {
    return (
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMX ||
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMR
    );
  }

  constructor(
    private profilesService: ProfilesService,
    private cd: ChangeDetectorRef,
    private dialog: CnhDialog,
    private messageService: MessageService
  ) {}

  public onToggle(event: InputSwitchOnChangeEvent) {
    this.searchByChange.emit(event.checked);

    if (this.form.getRawValue().assignmentEntities?.length > 0) {
      const confirmRef = this.dialog.open(ConfirmationDialogComponent, {
        width: CnhDialogSize.S,
        data: {
          header: 'Switch to ' + (this.searchBy ? 'VIN' : 'Tech Type'),
          message:
            '<b>You are about to change your search to ' +
            (this.searchBy ? 'VIN' : 'Tech Type') +
            '.</b><br/><br/>If you continue, all previous selections will be erased.',
          rejectLabel: 'Cancel',
          acceptLabel: 'Continue'
        }
      });

      confirmRef.closed.subscribe(res => {
        if (res) {
          this.form.get('assignmentEntities')!.setValue([]);
          this.form.get('assignmentEntities')!.updateValueAndValidity();
        } else {
          this.searchBy = !event.checked;
          this.searchByChange.emit(this.searchBy);
        }
        this.cd.detectChanges();
      });
    }
  }

  public importData(): void {
    const dialogRef = this.dialog.open(ImportAssignmentEntitiesModalComponent, {
      data: {
        deviceType: this.generalInfoForm.getRawValue().deviceType,
        productType: this.selectedProductType
      },
      width: CnhDialogSize.L
    });

    dialogRef.closed.subscribe((data: any) => {
      if (data) {
        this.conflictPopupAccepted.emit(data.items.length > 0);
        const assignmentEntities = data.items.map((entity: Items) => {
          return { name: entity.name, livestreamMode: entity.livestreamMode, type: entity.type };
        });

        this.form.value.assignmentEntities = this.form.value.assignmentEntities.filter((formEntity: ProductType) => {
          return !assignmentEntities.some((entity: ProductType) => entity.name === formEntity.name);
        });

        const assignmentEntitiesData = [...this.form.value.assignmentEntities, ...assignmentEntities].filter(
          (value, index, assignmentEntitiesArray) => {
            return (
              index ===
              assignmentEntitiesArray.findIndex(entity => entity.name === value.name && entity.type === value.type)
            );
          }
        );
        this.form.patchValue({ assignmentEntities: [...new Set(assignmentEntitiesData)] });
        const summary = `${data.message} were successfully selected.`;
        this.messageService.add({
          key: 'create-configuration-msg',
          severity: 'success',
          life: getMessageDisplayTime(summary),
          summary
        });
        this.cd.detectChanges();
      }
    });
  }

  public searchProductItem(): void {
    if (!this.searchItems.trim()) {
      return;
    }

    const currentEntities: ProductType[] = this.form.get('assignmentEntities')?.value;
    const currentEntityNames: string[] = currentEntities.map(entity => entity.name);

    const filteredSearchValue = [
      ...new Set(
        this.searchItems
          .split(',')
          .map(item => item.trim())
          .filter(item => !currentEntityNames.includes(item))
      )
    ];

    if (filteredSearchValue.length === 0) {
      this.searchItems = '';
      return;
    }

    this.profilesService
      .getSearchedProductItems(
        filteredSearchValue,
        this.selectedProductType,
        this.generalInfoForm.getRawValue().deviceType,
        [this.generalInfoForm.getRawValue().id]
      )
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe((data: any) => {
        this.form.patchValue({
          assignmentEntities: [...currentEntities, ...data.validItems]
        });
        this.conflictPopupAccepted.emit(data.validItems.length > 0);
        const filteredErrors = this.filterConflictError(data.validationErrors);
        if (filteredErrors.notFoundErrorList.length > 0 || filteredErrors.alreadyExistsErrorList.length > 0) {
          this.dialog.open(ProductItemErrorDialogComponent, {
            width: CnhDialogSize.M,
            data: {
              productType: this.selectedProductType,
              data: filteredErrors,
              searchCount: filteredSearchValue?.length
            }
          });
        }
        this.searchItems = '';
        this.cd.detectChanges();
      });
  }

  private filterConflictError(validationErrors: any): any {
    const notFoundErrorList = validationErrors.filter((error: any) =>
      error.message.toLowerCase().includes('not found')
    );
    const alreadyExistsErrorList = validationErrors.filter((error: any) =>
      error.message.toLowerCase().includes('configuration already exist')
    );
    return { notFoundErrorList, alreadyExistsErrorList };
  }
}
