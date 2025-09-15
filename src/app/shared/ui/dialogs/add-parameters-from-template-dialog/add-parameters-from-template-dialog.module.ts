import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { AddParametersFromTemplateDialogComponent } from './add-parameters-from-template-dialog.component';
import { AgGridTemplateModule } from '../../ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared.module';

@NgModule({
  declarations: [AddParametersFromTemplateDialogComponent],
  imports: [CommonModule, SharedModule, UiKitModule, AgGridTemplateModule],
  exports: [AddParametersFromTemplateDialogComponent]
})
export class AddParametersFromTemplateDialogModule {}
