import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ActionButton, ToggleButtonCellRendererParams } from '@interfaces/cell-renderer.interface';

@Component({
  selector: 'cpm-button-cell-renderer',
  templateUrl: './toggle-button-cell-renderer.component.html'
})
export class ToggleButtonCellRendererComponent implements ICellRendererAngularComp {
  public primaryButton!: ActionButton;
  public secondaryButton!: ActionButton;
  public isPrimaryButtonVisible: boolean = true;
  private params?: ToggleButtonCellRendererParams;

  agInit(params: ToggleButtonCellRendererParams): void {
    this.params = params;
    this.primaryButton = params.primaryButton;
    this.secondaryButton = params.secondaryButton;
    if (params.selectedItems) {
      this.isPrimaryButtonVisible = !Boolean(
        params.selectedItems().find((item: any) => item.id === params.node.data.id)
      );
    }
  }

  public refresh(): boolean {
    return false;
  }

  public onClickPrimary(event: Event): void {
    if (this.primaryButton.command) {
      this.primaryButton.command({
        event,
        params: this.params
      });
      this.isPrimaryButtonVisible = false;
    }
  }
  public onClickSecondary(event: Event): void {
    if (this.secondaryButton.command) {
      this.secondaryButton.command({
        event,
        params: this.params
      });
    }
    this.isPrimaryButtonVisible = true;
  }
}
