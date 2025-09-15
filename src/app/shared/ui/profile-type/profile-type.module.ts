import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { UiKitModule } from '../ui-kit';
import { ProfileTypeComponent } from './profile-type.component';

@NgModule({
  imports: [CommonModule, UiKitModule],
  declarations: [ProfileTypeComponent],
  exports: [ProfileTypeComponent]
})
export class ProfileTypeModule {}
