import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { DialogRef } from '@cnh/design-system';
import { Parameter, ParameterFieldsMapped } from '../../../../modules/parameters/services/parameters.models';

@Component({
  selector: 'cpm-view-parameter-dialog',
  templateUrl: './view-parameter-dialog.component.html',
  styleUrls: ['./view-parameter-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewParameterDialogComponent {
  public deviceType: string;
  public parameter: Parameter & ParameterFieldsMapped;

  constructor(
    @Inject(DIALOG_DATA) public data: { parameter: Parameter & ParameterFieldsMapped; deviceType: string },
    public dialogRef: DialogRef
  ) {
    this.parameter = data as any;
    this.deviceType = data.deviceType;
  }
}
