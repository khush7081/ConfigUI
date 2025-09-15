import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CPMValidators } from '../../../../../shared/validators/validators';
import { MultipleValues, Parameter } from '../../../services/parameters.models';
import { CanParameterFormComponent } from '../can-parameter-form/can-parameter-form.component';
import { ParametersService } from '../../../services/parameters.service';
import { MessageService } from 'primeng/api';
import { NUMERICTYPES, REPORT_TYPES } from '@constants/parameters.constants';
import { DATA_TYPES, DEVICE_TYPES } from '@constants/profiles.constants';

@Component({
  selector: 'cpm-signal-parameter-form',
  templateUrl: './signal-parameter-form.component.html',
  styleUrls: ['../can-parameter-form/can-parameter-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SignalParameterFormComponent extends CanParameterFormComponent implements OnInit, OnDestroy {
  public numericTypes = NUMERICTYPES;
  public reportTypes = REPORT_TYPES.filter(type => type.value !== 'histogram' && type.value !== 'count');
  public form: UntypedFormGroup = new UntypedFormGroup({
    artifactId: new UntypedFormControl(null),
    name: new UntypedFormControl(null, [Validators.required]),
    displayName: new UntypedFormControl(null),
    familyCode: new UntypedFormControl(null, [
      Validators.required,
      CPMValidators.noWhitespace,
      Validators.pattern('^[a-zA-Z0-9_/]+$')
    ]),
    parameterType: new UntypedFormControl(this.parametersTypes.signal),
    parameterGroup: new UntypedFormControl(null, [Validators.required]),
    reportType: new UntypedFormControl(null, [Validators.required]),
    visibility: new UntypedFormControl('ALWAYS'),
    userVisible: new UntypedFormControl(false),
    isag: new UntypedFormControl(false),
    confidential: new UntypedFormControl(false),
    payloadpath: new UntypedFormControl(null),
    parameter: new UntypedFormControl(null),
    uri: new UntypedFormControl(null, [Validators.required]),
    samplingFrequency: new UntypedFormControl(null),
    valueType: new UntypedFormControl('Numeric'),
    type: new UntypedFormControl('Int32', [Validators.required]),
    unitCode: new UntypedFormControl(null),
    encodedValues: new UntypedFormControl({}),
    displayUnitCodes: new UntypedFormControl({})
  });

  constructor(
    protected cd: ChangeDetectorRef,
    protected parametersService: ParametersService,
    protected messageService: MessageService
  ) {
    super(cd, parametersService, messageService);
  }

  private updateTypeControl(valueType: string) {
    const typeControl =
      valueType === 'Numeric'
        ? new UntypedFormControl(DATA_TYPES.int32, [Validators.required])
        : new UntypedFormControl(DATA_TYPES.string, [Validators.required]);

    this.form.addControl('type', typeControl);
    if (valueType === 'Text') {
      this.form.patchValue({ type: DATA_TYPES.string });
    } else {
      this.form.patchValue({ type: DATA_TYPES.int32 });
    }
  }

  get parameter(): Parameter {
    return this._parameter;
  }

  @Input() set parameter(parameter: Parameter | null) {
    if (!parameter) {
      return;
    }

    this.encodedValues = Object.keys(parameter.encodedValues!).length
      ? this.getEncodedValues(parameter.encodedValues as MultipleValues)
      : [{}];
    this.displayUnitCodes = parameter.displayUnitCodes as MultipleValues;
    this._parameter = parameter;
    this.form.patchValue(parameter);

    this.cd.detectChanges();
  }

  ngOnInit(): void {
    super.ngOnInit();
    this.updateFormValidations();
    if (this.isPCMXOrPCMRDevice) {
      this.form.get('valueType')?.valueChanges.subscribe(valueType => {
        this.updateTypeControl(valueType);
      });
    } else {
      this.form.removeControl('type');
    }
  }

  protected updateFormValidations(): void {
    switch (this.deviceType) {
      case DEVICE_TYPES.PCMR:
        this.addValidatorsToControl('name', Validators.pattern('^[a-zA-Z0-9_]+$'));
        this.addValidatorsToControl('parameter', Validators.required);
        this.addValidatorsToControl('samplingFrequency', Validators.min(0));
        this.addValidatorsToControl('samplingFrequency', Validators.max(20));
        break;
      case DEVICE_TYPES.PCMX:
        this.addValidatorsToControl('name', Validators.pattern('^[a-zA-Z0-9_/]+$'));
        this.addValidatorsToControl('parameterGroup', Validators.pattern('^[a-zA-Z0-9_/]+$'));
        this.addValidatorsToControl('payloadpath', Validators.required);
        this.addValidatorsToControl('displayName', Validators.required);
        this.addValidatorsToControl('samplingFrequency', Validators.min(0));
        this.addValidatorsToControl('samplingFrequency', Validators.max(20));
        break;
    }
  }

  ngOnDestroy(): void {
    super.ngOnDestroy();
  }
}
