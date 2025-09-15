import { Component } from '@angular/core';
import { LinkAction } from '@interfaces/cell-renderer.interface';
import { ICellRendererAngularComp } from 'ag-grid-angular';

@Component({
  selector: 'cpm-link-button-cell-renderer',
  templateUrl: './link-button-cell-renderer.component.html',
  styleUrls: ['./link-button-cell-renderer.component.scss']
})
export class LinkButtonCellRendererComponent implements ICellRendererAngularComp {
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
