import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { DropdownChangeEvent } from '@interfaces/grid.interface';
import { DropdownAction, DropdownCellRendererParams } from '@interfaces/cell-renderer.interface';

@Component({
  selector: 'cpm-dropdown-cell-renderer',
  templateUrl: './dropdown-cell-renderer.component.html',
  styleUrls: ['./dropdown-cell-renderer.component.scss']
})
export class DropdownCellRendererComponent implements ICellRendererAngularComp {
  public action!: DropdownAction;
  public initialCellValue: string = '';
  private params?: DropdownCellRendererParams;

  agInit(params: DropdownCellRendererParams): void {
    this.params = params;
    this.initialCellValue = params.value;
    this.action = params.dropdown;
  }

  public refresh(): boolean {
    return true;
  }

  public onChange(event: DropdownChangeEvent): void {
    if (this.params) {
      this.params.node.setDataValue(this.params.column!.getColId(), event.value);
    }
  }
}
