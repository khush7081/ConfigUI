import { Component } from '@angular/core';
import { IStatusPanelAngularComp } from 'ag-grid-angular';
import { StatusBarButton, StatusBarButtonParams } from '@interfaces/status-bar.interface';

@Component({
  selector: 'cpm-button-status-bar',
  templateUrl: './button-status-bar.component.html',
  styleUrls: ['./button-status-bar.component.scss']
})
export class ButtonStatusBarComponent implements IStatusPanelAngularComp {
  public button!: StatusBarButton;
  private params!: StatusBarButtonParams;

  agInit(params: StatusBarButtonParams): void {
    this.params = params;
    this.button = params.button;
  }

  onClick(event: Event): void {
    if (this.button.command) {
      this.button.command({
        event,
        params: this.params
      });
    }
  }
}
