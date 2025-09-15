import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { AddExistingParametersDialogComponent } from './add-existing-parameters-dialog.component';
import { AgGridTemplateModule } from '../../ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared.module';

@NgModule({
  declarations: [AddExistingParametersDialogComponent],
  imports: [CommonModule, SharedModule, UiKitModule, AgGridTemplateModule],
  exports: [AddExistingParametersDialogComponent]
})
export class AddExistingParametersDialogModule {}
