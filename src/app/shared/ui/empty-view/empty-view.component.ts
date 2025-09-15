import { Component, Input } from '@angular/core';

@Component({
  selector: 'cpm-empty-view',
  templateUrl: './empty-view.component.html',
  styleUrls: ['./empty-view.component.scss']
})
export class EmptyViewComponent {
  @Input() imagePath: string = '';
  @Input() labelText: string = '';
  @Input() actionText: string = '';
}
