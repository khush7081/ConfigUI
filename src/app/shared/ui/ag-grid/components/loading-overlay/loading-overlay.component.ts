import { Component } from '@angular/core';
import { ILoadingOverlayAngularComp } from 'ag-grid-angular';
import { ILoadingOverlayParams } from 'ag-grid-community';

@Component({
  selector: 'cpm-loading-overlay',
  templateUrl: './loading-overlay.component.html'
})
export class LoadingOverlayComponent implements ILoadingOverlayAngularComp {
  public params!: ILoadingOverlayParams;

  agInit(params: ILoadingOverlayParams): void {
    this.params = params;
  }
}
