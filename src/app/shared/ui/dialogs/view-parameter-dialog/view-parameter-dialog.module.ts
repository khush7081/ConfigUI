import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { ViewParameterDialogComponent } from './view-parameter-dialog.component';
import { ParamPreViewModule } from '../../../../modules/parameters/details/components/param-pre-view/param-pre-view.module';

@NgModule({
  declarations: [ViewParameterDialogComponent],
  imports: [CommonModule, UiKitModule, ParamPreViewModule],
  exports: [ViewParameterDialogComponent]
})
export class ViewParameterDialogModule {}
