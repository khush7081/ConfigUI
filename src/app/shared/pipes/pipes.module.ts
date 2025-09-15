import { NgModule } from '@angular/core';
import { MetricPreViewPipe } from './pre-view/metric-pre-view.pipe';
import { FileFormatPipe } from './file/file-format.pipe';

@NgModule({
  declarations: [MetricPreViewPipe, FileFormatPipe],
  exports: [MetricPreViewPipe, FileFormatPipe]
})
export class PipesModule {}
