import { Component } from '@angular/core';
import { ActivateCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ICellRendererAngularComp } from 'ag-grid-angular';

@Component({
  selector: 'cpm-dbc-status-cell-renderer',
  templateUrl: './dbc-status-cell-renderer.component.html',
  styleUrls: ['./dbc-status-cell-renderer.component.scss']
})
export class DbcStatusCellRendererComponent implements ICellRendererAngularComp {
  private params!: ActivateCellRendererParams;

  public status?: string;

  agInit(params: ActivateCellRendererParams): void {
    this.params = params;
    this.status = params.value;
  }

  public refresh(): boolean {
    return true;
  }
}
