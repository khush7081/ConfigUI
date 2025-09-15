import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/ui/shared.module';
import { UiKitModule } from '../../shared/ui/ui-kit/ui-kit.module';
import { FooterComponent } from './footer.component';

@NgModule({
  declarations: [FooterComponent],
  imports: [SharedModule, UiKitModule],
  exports: [FooterComponent]
})
export class FooterModule {}
