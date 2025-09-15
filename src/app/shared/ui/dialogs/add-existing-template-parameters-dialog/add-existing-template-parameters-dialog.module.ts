import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { AddExistingTemplateParametersDialogComponent } from './add-existing-template-parameters-dialog.component';
import { AgGridTemplateModule } from '../../ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared.module';

@NgModule({
  declarations: [AddExistingTemplateParametersDialogComponent],
  imports: [CommonModule, SharedModule, UiKitModule, AgGridTemplateModule],
  exports: [AddExistingTemplateParametersDialogComponent]
})
export class AddExistingTemplateParametersDialogModule {}
