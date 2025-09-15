import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DbcRoutingModule } from './dbc-routing.module';
import { DbcPage } from './dbc.page';
import { AgGridTemplateModule } from '../../shared/ui/ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared/ui/shared.module';
import { UiKitModule } from '../../shared/ui/ui-kit';
import { ImportDBCModalComponent } from './import/import-dbc-modal.component';
import { DragAndDropFileModule } from '../../shared/ui/upload-file/drag-and-drop-file/drag-and-drop-file.module';
import { FileItemModule } from '../../shared/ui/upload-file/file-item/file-item.module';
import { DbcStatusCellRendererComponent } from './components/dbc-status-cell-renderer/dbc-status-cell-renderer.component';
import { DbcCanParametersComponent } from './components/dbc-can-parameters/dbc-can-parameters.component';
import { DirectivesModule } from '../../shared/directives/directives.module';

@NgModule({
  declarations: [DbcPage, ImportDBCModalComponent, DbcStatusCellRendererComponent, DbcCanParametersComponent],
  imports: [
    DbcRoutingModule,
    AgGridTemplateModule,
    DragAndDropFileModule,
    FileItemModule,
    SharedModule,
    UiKitModule,
    DirectivesModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DbcModule {}
