import { NgModule } from '@angular/core';
import { NotFoundPage } from './not-found.page';
import { UiKitModule } from '../../shared/ui/ui-kit';
import { SharedModule } from '../../shared/ui/shared.module';

@NgModule({
  declarations: [NotFoundPage],
  imports: [SharedModule, UiKitModule],
  exports: [NotFoundPage]
})
export class NotFoundModule {}
