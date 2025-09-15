import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { PRODUCT_ITEM_TYPES } from '@constants/general.constants';
import { ProductType } from '@interfaces/general.interface';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { ConfirmationDialogComponent } from 'src/app/shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { UntypedFormGroup } from '@angular/forms';
@Component({
  selector: 'cpm-product-item',
  templateUrl: './product-item.component.html',
  styleUrls: ['./product-item.component.scss']
})
export class ProductItemComponent implements OnInit {
  @Input() form!: UntypedFormGroup;
  @Input() deviceType!: string;
  @Input() type!: string;
  @Input() isUniversal: boolean = false;
  @Input() action!: string;
  @Input() hasActiveRevision: boolean = false;

  public initSelectedProductItems: ProductType[] = [];
  public isWarningMessageVisible: boolean = false;
  public isWarningMessageClosed: boolean = false;

  constructor(private cnhDialog: CnhDialog, private cd: ChangeDetectorRef) {}

  get isPCMXOrPCMRDevice(): boolean {
    return this.deviceType === DEVICE_TYPES.PCMX || this.deviceType === DEVICE_TYPES.PCMR;
  }

  ngOnInit(): void {
    if (this.action === 'edit') {
      this.initSelectedProductItems = this.form.value.assignmentEntities.map((obj: any) => Object.assign({}, obj));
      this.form.get('assignmentEntities')!.valueChanges.subscribe(() => {
        if (!this.isWarningMessageClosed && this.hasActiveRevision) this.isWarningMessageVisible = true;
      });
    }
  }

  get productType(): string {
    return this.type === PRODUCT_ITEM_TYPES.techType ? 'tech types' : 'VINs';
  }
  get reassignmentWarningMessage(): string {
    const msg =
      this.type === PRODUCT_ITEM_TYPES.techType
        ? ' (and mapped to ceqid) and data sending to the cloud for tech types that were removed from the list will stopped.'
        : ' VINs and data sending to the cloud for VINs that were removed from the list will stoped.';
    return `Activated profiles will be reassigned for newly added ${
      this.isPCMXOrPCMRDevice
        ? msg
        : ', and universal profiles will be assigned for ' + this.productType + ' that were removed from the list.'
    }`;
  }

  get universalProfileMessage(): string {
    return `Universal configuration will be assigned automatically to all ${this.productType}, that don't have a particular configuration. You cannot select/deselect ${this.productType}.`;
  }

  public removeItem(item: ProductType): void {
    const indexToRemove = this.form.value.assignmentEntities.findIndex(
      (entity: ProductType) => entity.name === item.name
    );
    if (indexToRemove !== -1) {
      this.form.value.assignmentEntities.splice(indexToRemove, 1);
      this.form.get('assignmentEntities')!.updateValueAndValidity();
    }
  }

  public removeAllItem(): void {
    const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
      width: CnhDialogSize.S,
      data: {
        rejectLabel: 'Cancel',
        acceptLabel: 'Continue',
        header: `Remove All`,
        message: `<b>You are about to remove all the selected ${this.productType}.</b><br/><br/>If you continue, all previous selections will be erased.`
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        this.form.controls.assignmentEntities.setValue([]);
        this.form.get('assignmentEntities')!.updateValueAndValidity();
        this.cd.markForCheck();
      }
    });
  }

  public onToggle(evt: any, item: ProductType) {
    if (!this.isWarningMessageClosed && this.hasActiveRevision) {
      this.isWarningMessageVisible =
        this.initSelectedProductItems.find(prodItem => prodItem.name === item.name)?.livestreamMode !==
        item.livestreamMode;
    }
  }

  public closeWarningMessage(): void {
    this.isWarningMessageVisible = false;
    this.isWarningMessageClosed = true;
  }

  public resetWarningMessage(): void {
    this.isWarningMessageVisible = false;
    this.isWarningMessageClosed = true;
    this.form.controls.assignmentEntities.setValue([
      ...this.initSelectedProductItems.map((obj: any) => Object.assign({}, obj))
    ]);
    this.form.get('assignmentEntities')!.updateValueAndValidity();
  }
}
