import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../ui-kit';
import { SplitButtonComponent } from './split-button.component';

@NgModule({
  declarations: [SplitButtonComponent],
  imports: [CommonModule, UiKitModule],
  exports: [SplitButtonComponent]
})
export class SplitButtonModule {}
