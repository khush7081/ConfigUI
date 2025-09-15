import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { SharedModule } from '../../../shared/ui/shared.module';
import { UiKitModule } from '../../../shared/ui/ui-kit/ui-kit.module';
import { CreateProfilePage } from './create/create-profile-page.component';
import { FooterModule } from '../../../layout/footer/footer.module';
import { GeneralInfoComponent } from './components/steps/general-info/general-info.component';
import { EditProfilePage } from './edit/edit-profile.page';
import { ProfilesService } from '../services/profiles.service';
import { AgGridTemplateModule } from '../../../shared/ui/ag-grid/ag-grid-template.module';
import { EmptyViewModule } from '../../../shared/ui/empty-view/empty-view.module';
import { ParamPreViewModule } from '../../parameters/details/components/param-pre-view/param-pre-view.module';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { DutyStepComponent } from './components/steps/duty-step/duty-step.component';
import { CanStepComponent } from './components/steps/can-step/can-step.component';
import { BusAttributesComponent } from './components/steps/bus-attributes/bus-attributes.component';
import { ParametersService } from '../../parameters/services/parameters.service';
import { SetupProfileComponent } from './components/setup-profile/setup-profile.component';
import { CanParameterFormModule } from '../../parameters/details/components/can-parameter-form/can-parameter-form.module';
import { ProfileTypeModule } from '../../../shared/ui/profile-type';
import { RouterLeaveConfirmDialogModule } from '../../../shared/ui/dialogs/router-leave-confirm-dialog/router-leave-confirm-dialog.module';
import { ConfirmationDialogModule } from '../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.module';
import { ViewParameterDialogModule } from '../../../shared/ui/dialogs/view-parameter-dialog/view-parameter-dialog.module';
import { AddExistingParametersDialogModule } from '../../../shared/ui/dialogs/add-existing-can-parameters-dialog/add-existing-parameters-dialog.module';
import { AddExistingTemplateParametersDialogModule } from '../../../shared/ui/dialogs/add-existing-template-parameters-dialog/add-existing-template-parameters-dialog.module';
import { CopyDialogModule } from '../../../shared/ui/dialogs/copy-dialog/copy-dialog.module';
import { SplitButtonModule } from '../../../shared/ui/split-button/split-button.module';
import { ComplexParameterFormModule } from '../../parameters/details/components/complex-parameter-form/complex-parameter-form.module';
import { SignalParameterFormModule } from '../../parameters/details/components/signal-parameter-form/signal-parameter-form.module';
import { AddParametersFromTemplateDialogModule } from '../../../shared/ui/dialogs/add-parameters-from-template-dialog/add-parameters-from-template-dialog.module';
import { ProfilesStepModule } from './components/steps/profiles-step/profiles-step.module';
import { TelemetryStepComponent } from './components/steps/telemetry-step/telemetry-step.component';
import { DutyTreeStepComponent } from './components/steps/duty-tree-step/duty-tree-step.component';
import { MetricModalComponent } from '../../../shared/ui/dialogs/metric-modal/metric-modal.component';
import { MetricPreViewComponent } from '../../../shared/ui/dialogs/metric-modal/metric-pre-view/metric-pre-view.component';
import { PipesModule } from '../../../shared/pipes/pipes.module';
import { ReviewMetricsDialogModule } from '../../../shared/ui/dialogs/review-metrics-dialog/review-metrics-dialog.module';
import { TreeModule } from 'primeng/tree';
import { ImportAssignmentEntitiesModalComponent } from './components/import/import-assignment-entities/import-assignment-entities-modal.component';
import { FileItemModule } from '../../../shared/ui/upload-file/file-item/file-item.module';
import { DragAndDropFileModule } from '../../../shared/ui/upload-file/drag-and-drop-file/drag-and-drop-file.module';
import { DirectivesModule } from 'src/app/shared/directives/directives.module';
import { ProductItemModule } from './components/product-item/product-item.module';
import { ProductItemErrorDialogModule } from 'src/app/shared/ui/dialogs/product-item-error-dialog/product-item-error-dialog.module';
import { ProductItemStepComponent } from './components/steps/product-item-step/product-item-step.component';
import { EditProfileModalComponent } from './components/edit-profile-modal/edit-profile-modal.component';
import { ViewProfileModalComponent } from './components/view-profile-modal/view-profile-modal.component';
import { ProfileHistoryModalComponent } from './components/profile-history-modal/profile-history-modal.component';
import { ImportConfigurationProfileModalComponent } from './components/import/import-configuration-profile/import-configuration-profile-modal.component';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ProfileSelectionComponent } from './importprofile/steps/profile-selection/profile-selection.component';
import { UploadParamComponent } from './importprofile/steps/upload-params/upload-param.component';
import { ImportParamPrevComponent } from './importprofile/steps/status-step/import-param-prev.component';
import { ImportParamConfigComponent } from './importprofile/import-paramconfig.component';

@NgModule({
  declarations: [
    EditProfileModalComponent,
    ViewProfileModalComponent,
    CreateProfilePage,
    GeneralInfoComponent,
    EditProfilePage,
    BusAttributesComponent,
    CanStepComponent,
    DutyStepComponent,
    SetupProfileComponent,
    TelemetryStepComponent,
    DutyTreeStepComponent,
    MetricModalComponent,
    MetricPreViewComponent,
    ImportAssignmentEntitiesModalComponent,
    ImportConfigurationProfileModalComponent,
    ProductItemStepComponent,
    ProfileHistoryModalComponent,
    UploadParamComponent,
    ProfileSelectionComponent,
    ImportParamPrevComponent,
    ImportParamConfigComponent
  ],
  imports: [
    ReactiveFormsModule,
    CommonModule,
    SharedModule,
    UiKitModule,
    FooterModule,
    EmptyViewModule,
    AgGridTemplateModule,
    ParamPreViewModule,
    InfiniteScrollModule,
    ProductItemModule,
    ProfilesStepModule,
    CanParameterFormModule,
    ProfileTypeModule,
    RouterLeaveConfirmDialogModule,
    ConfirmationDialogModule,
    ViewParameterDialogModule,
    AddExistingParametersDialogModule,
    AddExistingTemplateParametersDialogModule,
    AddParametersFromTemplateDialogModule,
    CopyDialogModule,
    SplitButtonModule,
    ComplexParameterFormModule,
    SignalParameterFormModule,
    PipesModule,
    ReviewMetricsDialogModule,
    TreeModule,
    FileItemModule,
    DragAndDropFileModule,
    DirectivesModule,
    ProductItemErrorDialogModule
  ],
  exports: [CreateProfilePage, EditProfilePage],
  providers: [ProfilesService, ParametersService],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SingleProfileModule {}
