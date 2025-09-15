import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'fileFormat'
})
export class FileFormatPipe implements PipeTransform {
  transform(value: any): any {
    if (value?.includes(',')) {
      return value
        .replaceAll('.', '')
        .split(',')
        .map((format: string) => format.toUpperCase())
        .join(' or ');
    } else {
      return value?.toUpperCase();
    }
  }
}
