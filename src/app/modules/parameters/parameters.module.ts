import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CanParamsPage } from './can/can-params.page';
import { SignalParamsPage } from './signal/signal-params.page';
import { ParametersPage } from './parameters.page';
import { ParametersRoutingModule } from './parameters-routing.module';
import { UiKitModule } from '../../shared/ui/ui-kit/ui-kit.module';
import { SharedModule } from '../../shared/ui/shared.module';
import { AgGridTemplateModule } from '../../shared/ui/ag-grid/ag-grid-template.module';
import { ParametersService } from './services/parameters.service';
import { ViewParameterComponent } from './details/view/view-parameter.component';
import { FooterModule } from '../../layout/footer/footer.module';
import { ParamPreViewModule } from './details/components/param-pre-view/param-pre-view.module';
import { CanTemplatesComponent } from './can/templates/list/can-templates.component';
import { CreateTemplateComponent } from './details/create-template/create-template.component';
import { EmptyViewModule } from 'src/app/shared/ui/empty-view/empty-view.module';
import { ParametersImportComponent } from './can/parameters/import/parameters-import.component';
import { UploadFileComponent } from './can/parameters/import/steps/upload-file/upload-file.component';
import { CanParametersComponent } from './can/parameters/list/can-parameters.component';
import { CreateParameterComponent } from './details/create/create-parameter.component';
import { CanParameterFormModule } from './details/components/can-parameter-form/can-parameter-form.module';
import { EditParameterComponent } from './details/edit/edit-parameter.component';
import { ImportTemplateComponent } from './can/parameters/import/steps/template-step/import-template.component';
import { TemplateFormComponent } from './details/components/template-form/template-form.component';
import { EditTemplateComponent } from './details/edit-template/edit-template.component';
import { DirectivesModule } from '../../shared/directives/directives.module';
import { DragAndDropFileModule } from '../../shared/ui/upload-file/drag-and-drop-file/drag-and-drop-file.module';
import { FileItemModule } from '../../shared/ui/upload-file/file-item/file-item.module';
import { ViewParameterDialogModule } from '../../shared/ui/dialogs/view-parameter-dialog/view-parameter-dialog.module';
import { CopyDialogModule } from '../../shared/ui/dialogs/copy-dialog/copy-dialog.module';
import { SplitButtonModule } from '../../shared/ui/split-button/split-button.module';
import { SignalTemplatesComponent } from './signal/templates/list/signal-templates.component';
import { SignalParameterFormModule } from './details/components/signal-parameter-form/signal-parameter-form.module';
import { SignalParametersComponent } from './signal/parameters/list/signal-parameters.component';

@NgModule({
  declarations: [
    ParametersPage,
    CanParamsPage,
    SignalParamsPage,
    ViewParameterComponent,
    CanTemplatesComponent,
    CreateTemplateComponent,
    ParametersImportComponent,
    UploadFileComponent,
    ImportTemplateComponent,
    CanParametersComponent,
    CreateParameterComponent,
    EditParameterComponent,
    TemplateFormComponent,
    EditTemplateComponent,
    SignalTemplatesComponent,
    SignalParametersComponent
  ],
  imports: [
    ParametersRoutingModule,
    SharedModule,
    UiKitModule,
    AgGridTemplateModule,
    FooterModule,
    ParamPreViewModule,
    CanParameterFormModule,
    SignalParameterFormModule,
    ParamPreViewModule,
    EmptyViewModule,
    SharedModule,
    DragAndDropFileModule,
    FileItemModule,
    DirectivesModule,
    ViewParameterDialogModule,
    CopyDialogModule,
    SplitButtonModule
  ],
  providers: [ParametersService],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ParametersModule {}
