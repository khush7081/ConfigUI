import { Component, ChangeDetectionStrategy, Inject, OnInit } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@cnh/design-system';
import { PRODUCT_ITEM_TYPES, ShowOptions } from '@constants/general.constants';
import { ProductItemErrorDialogData } from '@interfaces/general.interface';
import { ColDef, GridOptions, ValueFormatterParams } from 'ag-grid-community';

@Component({
  selector: 'cpm-product-item-error-dialog',
  templateUrl: './product-item-error-dialog.component.html',
  styleUrls: ['./product-item-error-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductItemErrorDialogComponent implements OnInit {
  public showDataInOptions = ShowOptions;
  public headerMessage: string = '';
  public notFoundBodyMessage: string = '';
  public alreadyExistBodyMessage: string = '';
  public configExistColDef!: ColDef;
  public gridConfig: GridOptions = {
    rowModelType: 'clientSide'
  };

  constructor(@Inject(DIALOG_DATA) public data: ProductItemErrorDialogData, public dialogRef: DialogRef) {}

  ngOnInit(): void {
    this.updatePopupMessage();
    this.initGridColumns();
  }

  get conflictExistHeaderError(): string {
    return this.data.productType === PRODUCT_ITEM_TYPES.techType
      ? `The following VIN(s) within the tech types selected are already being used in other configurations:`
      : `The following VIN(s) are already being used in another configuration:`;
  }

  get conflictExistFooterError(): string {
    return this.data.productType === PRODUCT_ITEM_TYPES.techType
      ? `If you continue, the VIN(s) above will retain the old profile. 
      If you want the VIN(s) above to be associated with the new profile, 
      please return to old profile and remove the VIN(s) when possible.`
      : `If you continue, these VIN(s) will be removed from the old configuration and added to the one
      you are creating/editing. If you want the VIN(s) to remain associated with the old profile,
      please remove these VIN(s) from the current selection.`;
  }

  updatePopupMessage() {
    this.headerMessage =
      this.isProductItemNotFoundError && this.isConfigExistError
        ? 'Multiple Conflicts Exist'
        : this.isProductItemNotFoundError
        ? `${this.productType} Not Found`
        : 'Configurations Already Exists';

    if (this.isConfigExistError) {
      this.alreadyExistBodyMessage = `The following ${this.productType} are already being used in other configurations.`;
    }
    if (this.isProductItemNotFoundError) {
      this.notFoundBodyMessage = `${this.data.data.notFoundErrorList?.length} out of ${this.data.searchCount} ${this.productType} were not found. The ${this.productType} listed below could not be found and have not been added to the current selection`;
    }
  }

  get isProductItemNotFoundError(): boolean {
    return this.data.data.notFoundErrorList?.length > 0;
  }

  get isConfigExistError(): boolean {
    return this.data.data.alreadyExistsErrorList?.length > 0;
  }

  get isConflictExistError(): boolean {
    return this.data.data.conflictErrorList?.length > 0;
  }

  get productType(): string {
    return this.data.productType === PRODUCT_ITEM_TYPES.techType ? 'Tech Types' : 'VIN(s)';
  }

  copyNotFoundErrors(): string {
    return this.data.data.notFoundErrorList.map((item: any) => item.name).join(',');
  }

  initGridColumns() {
    let columnDefs: ColDef[] = [];

    if (this.isConfigExistError) {
      columnDefs = [
        {
          headerName: this.productType,
          field: 'name',
          minWidth: 130,
          suppressMenu: true
        },
        {
          headerName: 'Configuration Name',
          field: 'configurationName',
          minWidth: 130,
          suppressMenu: true
        }
      ];
    } else if (this.isConflictExistError) {
      columnDefs = [
        {
          headerName: this.productType,
          field: 'entity',
          minWidth: 130,
          suppressMenu: true
        },
        {
          headerName:
            this.data.productType === PRODUCT_ITEM_TYPES.techType ? 'VIN(s) within Tech Type' : 'Parent Tech Type',
          headerClass: 'ag-header-text-wrap',
          field: 'conflicts',
          width: 250,
          suppressMenu: true,
          valueFormatter: (params: ValueFormatterParams) => params.value.join(', ')
        },
        {
          headerName: 'Configuration',
          field: 'configurationName',
          width: 250,
          suppressMenu: true
        }
      ];
    }

    this.gridConfig.columnDefs = columnDefs;
  }
}
