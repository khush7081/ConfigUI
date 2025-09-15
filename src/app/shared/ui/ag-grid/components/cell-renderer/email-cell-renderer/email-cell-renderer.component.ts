import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'cpm-email-cell-renderer',
  templateUrl: './email-cell-renderer.component.html',
  styleUrls: ['./email-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmailCellRendererComponent implements ICellRendererAngularComp {
  public value!: {
    lastName?: string;
    firstName?: string;
    email: string;
  };
  private params?: ICellRendererParams;

  get isUserDataVisible(): boolean {
    return Boolean(this.value && Object.keys(this.value).length);
  }

  agInit(params: ICellRendererParams): void {
    this.params = params;
    this.value = this.params.value;
  }

  public refresh(): boolean {
    return true;
  }
}
