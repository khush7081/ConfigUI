import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'cpm-list-cell-renderer',
  templateUrl: './list-cell-renderer.component.html',
  styleUrls: ['./list-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListCellRendererComponent implements ICellRendererAngularComp {
  public value!: number[];
  public moreItemsCount: number = 0;

  agInit(params: ICellRendererParams): void {
    this.value = params.value.slice(0, 5);
    if (params.value.length >= 6) {
      this.moreItemsCount = params.value.length - 5;
    }
  }

  public refresh(): boolean {
    return true;
  }
}
