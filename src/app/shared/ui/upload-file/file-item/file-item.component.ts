import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { formatBytes } from '../../../../utils/utils';

@Component({
  selector: 'cpm-file-item',
  templateUrl: './file-item.component.html',
  styleUrls: ['./file-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FileItemComponent {
  @Input() file!: File;
  @Input() iconSrc: string = '';
  @Output() delete = new EventEmitter<void>();

  get size(): string {
    return formatBytes(this.file.size);
  }
}
