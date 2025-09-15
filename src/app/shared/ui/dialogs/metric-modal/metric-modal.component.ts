import { ChangeDetectionStrategy, Component, Inject, OnInit } from '@angular/core';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { DialogRef } from '@cnh/design-system';
import { UntypedFormArray, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DEVICE_TYPES, METRIC_FUNCTIONS, METRIC_MODAL_MODE } from '@constants/profiles.constants';
import { SELECTION_MODE } from '@constants/grid.constants';

@Component({
  selector: 'cpm-metric',
  templateUrl: './metric-modal.component.html',
  styleUrls: ['./metric-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MetricModalComponent implements OnInit {
  public modes = METRIC_MODAL_MODE;
  public metricFormArray!: UntypedFormArray;
  public functions = METRIC_FUNCTIONS;
  public windowRange: { [key: string]: any } = { min: 1, max: null };
  public deviceType!: string;

  constructor(
    @Inject(DIALOG_DATA)
    public data: {
      parameterDisplayName: string;
      parameterType: string;
      metrics: any[];
      mode: string;
      selectionMode: string;
      deviceType: string;
      parameterFamilycode?: string;
    },
    public dialogRef: DialogRef
  ) {}

  private initFormGroup(): UntypedFormGroup {
    return new UntypedFormGroup({
      metricName: new UntypedFormControl(null, [Validators.required]),
      name:
        this.isMultiSeletionMode || this.deviceType === DEVICE_TYPES.PCMR
          ? new UntypedFormControl(null)
          : new UntypedFormControl(null, [Validators.required]),
      window: new UntypedFormControl(1),
      priority: this.deviceType === DEVICE_TYPES.PCMR ? new UntypedFormControl(null) : new UntypedFormControl(1),
      parameterType: new UntypedFormControl(this.data.parameterType),
      parameterDisplayName: new UntypedFormControl(this.data.parameterDisplayName),
      function: new UntypedFormControl('last')
      // isEdited: new UntypedFormControl(true)
    });
  }

  ngOnInit(): void {
    this.deviceType = this.data.deviceType;
    this.metricFormArray = new UntypedFormArray([this.initFormGroup()]);

    if (this.data.metrics && this.data.metrics.length > 0) {
      this.metricFormArray.removeAt(0);
      this.data.metrics.forEach(metric => {
        const fg = this.cloneFormGroup();
        fg.patchValue(metric);
        this.metricFormArray.push(fg);
      });
    }

    if (this.data.metrics.length === 0) {
      this.metricFormArray.removeAt(0);
      const fg = this.cloneFormGroup();
      fg.patchValue({
        [this.deviceType === DEVICE_TYPES.PCMX ? 'name' : 'metricName']: this.data.parameterFamilycode
      });
      this.metricFormArray.push(fg);
    }

    if (this.deviceType === DEVICE_TYPES.PCMX) {
      this.metricFormArray.controls[0].get('name')?.disable();
      this.removeMetricControl();
      const excludedValues = new Set(['now', 'on_change']);
      this.functions = this.functions.filter(({ value }) => !excludedValues.has(value));
    }
    //TOBE uncommented when new metric generation is implemented
    // const fgArray = this.metricFormArray.controls as UntypedFormGroup[];

    // fgArray.forEach((group: UntypedFormGroup) => {
    //   group.valueChanges.subscribe(() => {
    //     if (group.dirty && !group.get('isEdited')?.value) {
    //       group.get('isEdited')?.setValue(true, { emitEvent: false });
    //     }
    //   });
    // });
  }

  public removeMetricControl() {
    this.metricFormArray.controls.forEach(formGroup => {
      if (formGroup instanceof UntypedFormGroup) {
        formGroup.removeControl('metricName');
      }
    });
  }

  public get headerText(): string {
    return this.data.selectionMode === SELECTION_MODE.mulitple
      ? 'Add Metric(s) for selected parameters'
      : (this.data.mode === this.modes.add ? 'Add' : 'Edit') +
        ' Metric' +
        (this.data.mode === this.modes.editSingle ? '' : '(s)') +
        ' for ' +
        this.data.parameterDisplayName
      ? this.data.parameterDisplayName
      : '-';
  }

  public get isMultiSeletionMode(): boolean {
    return this.data.selectionMode === SELECTION_MODE.mulitple;
  }

  private cloneFormGroup(): UntypedFormGroup {
    return this.initFormGroup();
  }

  public addMetricPanel(): void {
    const fg = this.cloneFormGroup();
    fg.patchValue({ metricName: this.data.parameterFamilycode });
    this.metricFormArray.push(fg);
  }

  public removeMetricPanel(index: number): void {
    this.metricFormArray.removeAt(index);
  }

  public addMetric(): void {
    const fg = this.metricFormArray.controls as UntypedFormGroup[];
    fg.forEach((form: UntypedFormGroup) => {
      Object.values(form.controls).forEach(control => {
        control.markAsDirty();
      });
    });
    this.metricFormArray.controls.forEach((x: any) => {
      x.controls.name.updateValueAndValidity();
    });
    if (this.metricFormArray.controls.some(x => x.invalid)) {
      return;
    }
    this.metricFormArray.controls[0].get('name')?.enable();
    this.dialogRef.close(this.metricFormArray);
  }

  public closeDialog(): void {
    this.dialogRef.close();
  }
}
