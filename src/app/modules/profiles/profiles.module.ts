import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ProfilesRoutingModule } from './profiles-routing.module';
import { ProfilesPage } from './profiles.page';
import { AgGridTemplateModule } from '../../shared/ui/ag-grid/ag-grid-template.module';
import { SharedModule } from '../../shared/ui/shared.module';
import { UiKitModule } from '../../shared/ui/ui-kit';
import { ProfileTypeModule } from '../../shared/ui/profile-type';
import { ProfileStatusCellRendererComponent } from './components';
import { DirectivesModule } from '../../shared/directives/directives.module';
import { ProfilesStepModule } from './single-profile/components/steps/profiles-step/profiles-step.module';
import { TreeModule } from 'primeng/tree';
import { ProductItemModule } from './single-profile/components/product-item/product-item.module';
import { SplitButtonModule } from 'src/app/shared/ui/split-button/split-button.module';

@NgModule({
  declarations: [ProfilesPage, ProfileStatusCellRendererComponent],
  imports: [
    ProfilesRoutingModule,
    AgGridTemplateModule,
    SharedModule,
    UiKitModule,
    ProductItemModule,
    ProfilesStepModule,
    ProfileTypeModule,
    DirectivesModule,
    TreeModule,
    SplitButtonModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ProfilesModule {}
