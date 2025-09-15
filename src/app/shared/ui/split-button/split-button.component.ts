import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Priority } from '@cnh/design-system/core/common-behaviors/priority';
import { Size } from '@cnh/design-system/core/common-behaviors/size';
import { MenuItem } from '@cnh/design-system/api';

@Component({
  selector: 'cpm-split-button',
  templateUrl: './split-button.component.html',
  styleUrls: ['./split-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SplitButtonComponent {
  @Output() leftButtonClick = new EventEmitter<Event>();
  @Input() label!: string;
  @Input() size: Size = 'md';
  @Input() priority: Priority = 'primary';
  @Input() disabled: boolean = false;
  @Input() model: MenuItem[] = [];
}
