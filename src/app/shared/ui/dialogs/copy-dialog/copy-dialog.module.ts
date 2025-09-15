import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { CopyDialogComponent } from './copy-dialog.component';
import { SharedModule } from '../../shared.module';

@NgModule({
  declarations: [CopyDialogComponent],
  imports: [CommonModule, SharedModule, UiKitModule],
  exports: [CopyDialogComponent]
})
export class CopyDialogModule {}
