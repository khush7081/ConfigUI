import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CatalogRoutingModule } from './catalog-routing.module';
import { CatalogPage } from './catalog.page';
import { AgGridTemplateModule } from '../../shared/ui/ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared/ui/shared.module';
import { UiKitModule } from '../../shared/ui/ui-kit';
import { ImportDataModalComponent } from './components/import-data-modal/import-data-modal.component';
import { DragAndDropFileModule } from '../../shared/ui/upload-file/drag-and-drop-file/drag-and-drop-file.module';
import { FileItemModule } from '../../shared/ui/upload-file/file-item/file-item.module';
import { DirectivesModule } from '../../shared/directives/directives.module';

@NgModule({
  declarations: [CatalogPage, ImportDataModalComponent],
  imports: [
    CatalogRoutingModule,
    AgGridTemplateModule,
    DragAndDropFileModule,
    FileItemModule,
    SharedModule,
    UiKitModule,
    DirectivesModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CatalogModule {}
