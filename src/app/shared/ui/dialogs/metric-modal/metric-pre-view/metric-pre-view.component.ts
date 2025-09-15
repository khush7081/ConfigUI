import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormArray } from '@angular/forms';

@Component({
  selector: 'cpm-metric-pre-view',
  templateUrl: './metric-pre-view.component.html',
  styleUrls: ['./metric-pre-view.component.scss']
})
export class MetricPreViewComponent implements OnInit {
  @Input() formArray!: UntypedFormArray;
  @Input() isMultiSeletionMode!: boolean;
  @Input() deviceType!: string;
  public parameterfamilyCode!: string;

  ngOnInit(): void {
    this.parameterfamilyCode = this.formArray?.at(0)?.value?.name || '';
  }
}
