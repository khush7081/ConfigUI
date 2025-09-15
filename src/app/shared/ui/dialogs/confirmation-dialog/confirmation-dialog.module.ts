import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { ConfirmationDialogComponent } from './confirmation-dialog.component';

@NgModule({
  declarations: [ConfirmationDialogComponent],
  imports: [CommonModule, UiKitModule],
  exports: [ConfirmationDialogComponent]
})
export class ConfirmationDialogModule {}
