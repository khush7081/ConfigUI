import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'cpm-text-wrap-cell-renderer',
  templateUrl: './text-wrap-cell-renderer.component.html',
  styleUrls: ['./text-wrap-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TextWrapCellRendererComponent implements ICellRendererAngularComp {
  public value!: string;

  agInit(params: ICellRendererParams): void {
    this.value = params.value;
  }

  public refresh(): boolean {
    return true;
  }
}
