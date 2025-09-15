import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { ConfirmationDialogData } from '@interfaces/general.interface';
import { DialogRef } from '@cnh/design-system';

@Component({
  selector: 'cpm-confirmation-dialog',
  templateUrl: './confirmation-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmationDialogComponent {
  constructor(@Inject(DIALOG_DATA) public data: ConfirmationDialogData, public dialogRef: DialogRef) {}
}
