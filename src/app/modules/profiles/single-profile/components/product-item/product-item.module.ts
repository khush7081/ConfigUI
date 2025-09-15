import { NgModule } from '@angular/core';
import { SharedModule } from '../../../../../shared/ui/shared.module';
import { UiKitModule } from '../../../../../shared/ui/ui-kit';
import { ProductItemComponent } from './product-item.component';

@NgModule({
  declarations: [ProductItemComponent],
  imports: [SharedModule, UiKitModule],
  exports: [ProductItemComponent]
})
export class ProductItemModule {}
