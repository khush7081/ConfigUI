import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../../shared/ui/shared.module';
import { UiKitModule } from '../../../../../../shared/ui/ui-kit/ui-kit.module';
import { ProfilesStepComponent } from './profiles-step.component';
import { ProfileTypeModule } from '../../../../../../shared/ui/profile-type';

@NgModule({
  declarations: [ProfilesStepComponent],
  imports: [SharedModule, UiKitModule, ProfileTypeModule],
  exports: [ProfilesStepComponent]
})
export class ProfilesStepModule {}
