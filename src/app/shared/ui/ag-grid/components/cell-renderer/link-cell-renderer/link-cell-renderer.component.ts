import { Component } from '@angular/core';
import { LinkAction } from '@interfaces/cell-renderer.interface';
import { ICellRendererAngularComp } from 'ag-grid-angular';

@Component({
  selector: 'cpm-link-cell-renderer',
  templateUrl: './link-cell-renderer.component.html',
  styleUrls: ['./link-cell-renderer.component.scss']
})
export class LinkCellRendererComponent implements ICellRendererAngularComp {
  public actionItem!: LinkAction;

  agInit(params: LinkAction): void {
    this.actionItem = params;
  }

  public refresh(): boolean {
    return false;
  }

  public onActionClick(event: Event, actionItem: LinkAction): void {
    if (actionItem.command) {
      actionItem.command({ event, params: actionItem });
    }
  }
}
