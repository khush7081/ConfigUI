import { ActivateOptions } from './../../../../../interfaces/cell-renderer.interface';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ActivateCellRendererParams } from '@interfaces/cell-renderer.interface';

@Component({
  selector: 'cpm-activate-cell-renderer',
  templateUrl: './activate-cell-renderer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActivateCellRendererComponent implements ICellRendererAngularComp {
  public params!: ActivateCellRendererParams;
  public options!: ActivateOptions;
  public disabled: boolean = false;

  agInit(params: ActivateCellRendererParams): void {
    this.params = params;
    this.options = this.params.options;
    this.disabled = this.params.options.disabled();
  }

  public refresh(): boolean {
    return true;
  }

  public onClick(event: Event, selectedItem: any, isButtonClicked?: boolean): void {
    if (isButtonClicked && this.options.menuItems) {
      return;
    }

    this.params.actions.command(selectedItem, {
      event,
      params: this.params
    });
  }
}
