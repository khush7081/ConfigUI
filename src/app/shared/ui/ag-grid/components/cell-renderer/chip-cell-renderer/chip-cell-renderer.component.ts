import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChipCellRendererColor } from '@constants/cell-renderer.constants';
import { ChipCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ICellRendererAngularComp } from 'ag-grid-angular';

@Component({
  selector: 'cpm-chip-cell-renderer',
  templateUrl: 'chip-cell-renderer.component.html',
  styleUrls: ['./chip-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChipCellRendererComponent implements ICellRendererAngularComp {
  public params!: ChipCellRendererParams;

  agInit(params: ChipCellRendererParams): void {
    this.params = params;
    const screenRule = this.params.rule
      .filter(rule => rule.screen.includes(this.params.screenName) && rule.label === this.params.label)
      .map(obj => obj.color);
    this.params.class = ChipCellRendererColor[screenRule[0]];
  }

  public refresh(): boolean {
    return false;
  }
}
