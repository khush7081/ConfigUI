import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { InputCellRendererParams, InputOptions } from '@interfaces/cell-renderer.interface';

@Component({
  selector: 'cpm-input-cell-renderer',
  templateUrl: './input-cell-renderer.component.html',
  styleUrls: ['./input-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InputCellRendererComponent implements ICellRendererAngularComp {
  public value!: string | number;
  public options!: InputOptions;
  private params!: InputCellRendererParams;

  agInit(params: InputCellRendererParams): void {
    this.params = params;
    this.options = params.options;
    this.value = this.params.value;
  }

  public refresh(): boolean {
    return true;
  }
}
