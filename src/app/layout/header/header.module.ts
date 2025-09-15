import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './header.component';
import { UiKitModule } from '../../shared/ui/ui-kit/ui-kit.module';

@NgModule({
  declarations: [HeaderComponent],
  imports: [CommonModule, UiKitModule],
  exports: [HeaderComponent]
})
export class HeaderModule {}
