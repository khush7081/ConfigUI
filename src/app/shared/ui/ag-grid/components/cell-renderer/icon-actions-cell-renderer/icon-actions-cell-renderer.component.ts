import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { IconAction, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';

@Component({
  selector: 'cpm-icon-actions-cell-renderer',
  templateUrl: './icon-actions-cell-renderer.component.html',
  styleUrls: ['./icon-actions-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IconActionsCellRendererComponent implements ICellRendererAngularComp {
  public actionItems: IconAction[] = [];
  private params?: IconActionsCellRendererParams;

  agInit(params: IconActionsCellRendererParams): void {
    this.params = params;
    this.actionItems = params.actions.filter((action: IconAction) => !(action.isHidden && action.isHidden()));
  }

  public refresh(): boolean {
    return false;
  }

  public onActionClick(event: Event, actionItem: IconAction): void {
    if (actionItem.command) {
      actionItem.command({
        event,
        params: this.params
      });
    }
  }
}
