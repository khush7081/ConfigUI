import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { AgGridTemplateModule } from '../../ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared.module';
import { ReviewMetricsDialogComponent } from './review-metrics-dialog.component';
import { EmptyViewModule } from '../../empty-view/empty-view.module';

@NgModule({
  declarations: [ReviewMetricsDialogComponent],
  exports: [ReviewMetricsDialogComponent],
  imports: [CommonModule, SharedModule, UiKitModule, AgGridTemplateModule, EmptyViewModule]
})
export class ReviewMetricsDialogModule {}
