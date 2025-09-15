import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { CheckboxCellRendererParams, CheckboxChangeEvent } from '@interfaces/cell-renderer.interface';

@Component({
  selector: 'cpm-checkbox-cell-renderer',
  templateUrl: './checkbox-cell-renderer.component.html',
  styleUrls: ['./checkbox-cell-renderer.component.scss']
})
export class CheckboxCellRendererComponent implements ICellRendererAngularComp {
  public disabled: boolean = false;
  public value!: boolean;
  private params?: CheckboxCellRendererParams;
  public tooltip!: string;

  agInit(params: CheckboxCellRendererParams): void {
    this.params = params;
    this.value = this.params.value;
    this.tooltip = params.tooltip();
    this.disabled = params.disabled();
  }

  public refresh(): boolean {
    return true;
  }

  public onChange(event: CheckboxChangeEvent): void {
    if (this.params) {
      const colId: string = this.params.column!.getColId();
      this.params.node.setDataValue(colId, event.checked);
    }
    this.params!.command(this.params);
  }
}
