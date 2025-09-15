import { NgModule } from '@angular/core';
import { SharedModule } from '../shared.module';
import { EmptyViewComponent } from './empty-view.component';

@NgModule({
  declarations: [EmptyViewComponent],
  imports: [SharedModule],
  exports: [EmptyViewComponent]
})
export class EmptyViewModule {}
