import { NgModule } from '@angular/core';
import { ParamPreViewComponent } from './param-pre-view.component';
import { SharedModule } from '../../../../../shared/ui/shared.module';
import { UiKitModule } from '../../../../../shared/ui/ui-kit/ui-kit.module';

@NgModule({
  declarations: [ParamPreViewComponent],
  imports: [UiKitModule, SharedModule],
  exports: [ParamPreViewComponent]
})
export class ParamPreViewModule {}
