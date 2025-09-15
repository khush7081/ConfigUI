import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@cnh/design-system';
import { ConfirmationDialogData } from '@interfaces/general.interface';

@Component({
  selector: 'cpm-router-leave-confirm-dialog',
  templateUrl: './router-leave-confirm-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RouterLeaveConfirmDialogComponent {
  constructor(public dialogRef: DialogRef, @Inject(DIALOG_DATA) public data: ConfirmationDialogData) {}
}
