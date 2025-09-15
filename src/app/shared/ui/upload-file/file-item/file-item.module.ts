import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { FileItemComponent } from './file-item.component';

@NgModule({
  declarations: [FileItemComponent],
  imports: [CommonModule, UiKitModule],
  exports: [FileItemComponent]
})
export class FileItemModule {}
