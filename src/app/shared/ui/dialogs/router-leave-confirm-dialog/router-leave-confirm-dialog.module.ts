import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLeaveConfirmDialogComponent } from './router-leave-confirm-dialog.component';
import { UiKitModule } from '../../ui-kit';

@NgModule({
  declarations: [RouterLeaveConfirmDialogComponent],
  imports: [CommonModule, UiKitModule],
  exports: [RouterLeaveConfirmDialogComponent]
})
export class RouterLeaveConfirmDialogModule {}
