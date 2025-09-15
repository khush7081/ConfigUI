import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'cpm-date-align-cell-renderer',
  templateUrl: './date-cell-renderer.component.html',
  styleUrls: ['./date-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DateCellRendererComponent implements ICellRendererAngularComp {
  public value!: string;

  agInit(params: ICellRendererParams): void {
    this.value = params.value;
  }

  public refresh(): boolean {
    return true;
  }
}
