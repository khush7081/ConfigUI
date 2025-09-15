import { NgModule } from '@angular/core';
import { LoginPage } from './login.page';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UiKitModule } from '../../shared/ui/ui-kit/ui-kit.module';

@NgModule({
  declarations: [LoginPage],
  imports: [CommonModule, RouterModule, UiKitModule],
  exports: [LoginPage]
})
export class LoginModule {}
