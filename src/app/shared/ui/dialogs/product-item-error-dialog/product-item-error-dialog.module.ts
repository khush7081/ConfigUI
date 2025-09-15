import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiKitModule } from '../../ui-kit';
import { AgGridTemplateModule } from '../../ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared.module';
import { EmptyViewModule } from '../../empty-view/empty-view.module';
import { ProductItemErrorDialogComponent } from './product-item-error-dialog.component';
import { DirectivesModule } from 'src/app/shared/directives/directives.module';
import { AccordionModule } from 'primeng/accordion';
@NgModule({
  declarations: [ProductItemErrorDialogComponent],
  exports: [ProductItemErrorDialogComponent],
  imports: [
    CommonModule,
    SharedModule,
    UiKitModule,
    AgGridTemplateModule,
    EmptyViewModule,
    DirectivesModule,
    AccordionModule
  ]
})
export class ProductItemErrorDialogModule {}
