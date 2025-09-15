import { Directive, ElementRef, Input, OnInit } from '@angular/core';
import { FeatureToggleService } from '../../services/feature-toggle/feature-toggle.service';

@Directive({
  selector: '[appFeatureToggle]'
})
export class FeatureToggleDirective implements OnInit {
  @Input() featureName: string = '';
  @Input() type: string = '';
  @Input() disabled: boolean = false;

  constructor(private el: ElementRef, private featureToggleService: FeatureToggleService) {}

  ngOnInit() {
    if (!this.featureToggleService.toggleOff(this.featureName, this.type)) {
      const parent = this.el.nativeElement.parentNode;
      if (this.disabled) {
        parent.classList.add('disabled');
      } else {
        parent.removeChild(this.el.nativeElement);
      }
    }
  }
}
