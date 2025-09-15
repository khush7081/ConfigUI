import { Pipe, PipeTransform } from '@angular/core';
import { getMetricLabel } from '@constants/grid.constants';
@Pipe({
  name: 'metricLabel'
})
export class MetricPreViewPipe implements PipeTransform {
  transform(value: any, type: any): any {
    return getMetricLabel(value, type);
  }
}
