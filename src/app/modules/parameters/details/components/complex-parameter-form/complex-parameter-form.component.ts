import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormControl, UntypedFormGroup, ValidatorFn, Validators } from '@angular/forms';
import { CPMValidators } from '../../../../../shared/validators/validators';
import { MultipleValues, Parameter } from '../../../services/parameters.models';
import { CanParameterFormComponent } from '../can-parameter-form/can-parameter-form.component';
import { ParametersService } from '../../../services/parameters.service';
import { PARAMETER_OPERATORS, REPORT_TYPES } from '@constants/parameters.constants';
import { takeUntil } from 'rxjs/operators';
import { DropdownGroupOption, OperandFieldsGroupOptions } from '@interfaces/general.interface';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'cpm-complex-parameter-form',
  templateUrl: './complex-parameter-form.component.html',
  styleUrls: ['../can-parameter-form/can-parameter-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ComplexParameterFormComponent extends CanParameterFormComponent implements OnInit, OnDestroy {
  @Input() canParameters!: Parameter[];
  @Input() signalParameters!: Parameter[];
  protected _deviceType: string = '';
  get deviceType(): string {
    return this._deviceType;
  }
  @Input()
  set deviceType(value: string) {
    this._deviceType = value;
  }
  public operandGroupOptions!: DropdownGroupOption<Parameter>[];
  public operandOptions: OperandFieldsGroupOptions = {
    operandA: [],
    operandB: []
  };
  public parameterOperators: string[] = PARAMETER_OPERATORS;
  public reportTypes = REPORT_TYPES.filter(
    type => type.value !== 'histogram' && type.value !== 'count' && type.value !== 'mavg'
  );
  public form: UntypedFormGroup = new UntypedFormGroup({
    artifactId: new UntypedFormControl(null),
    displayName: new UntypedFormControl(null, [Validators.required]),
    familyCode: new UntypedFormControl(null, [
      Validators.required,
      CPMValidators.noWhitespace,
      Validators.pattern('^[a-zA-Z0-9_/]+$')
    ]),
    operandA: new UntypedFormControl(null, [Validators.required]),
    triggerA: new UntypedFormControl(false),
    operandB: new UntypedFormControl(null, [Validators.required]),
    triggerB: new UntypedFormControl(false),
    operator: new UntypedFormControl(null, [Validators.required]),
    parameterType: new UntypedFormControl(this.parametersTypes.complex),
    parameterGroup: new UntypedFormControl(null, [Validators.required]),
    reportType: new UntypedFormControl(null, [Validators.required]),
    visibility: new UntypedFormControl('ALWAYS'),
    userVisible: new UntypedFormControl(false),
    isag: new UntypedFormControl(false),
    confidential: new UntypedFormControl(false),
    resolution: new UntypedFormControl(0),
    offset: new UntypedFormControl(0, [Validators.required]),
    min: new UntypedFormControl(0),
    max: new UntypedFormControl(0),
    valueType: new UntypedFormControl('Numeric'),
    samplingPeriod: new UntypedFormControl(1000),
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

  atLeastOneTriggerChecked(): ValidatorFn {
    return (group: AbstractControl) => {
      const triggerA = group.get('triggerA');
      const triggerB = group.get('triggerB');

      if (!triggerA?.value && !triggerB?.value) {
        return { atLeastOneTriggerChecked: true };
      }
      return null;
    };
  }

  get isPCMXOrPCMR(): boolean {
    return this.deviceType === DEVICE_TYPES.PCMX || this.deviceType === DEVICE_TYPES.PCMR;
  }

  get parameter(): Parameter {
    return this._parameter;
  }

  get parameterPreviewData(): Parameter {
    return {
      ...this.form.value,
      operandA: {
        ...this.form.value.operandA,
        name: [...this.canParameters, ...this.signalParameters].find(
          param => param.canId === this.form.value.operandA?.canId
        )?.displayName,
        trigger: this.form.value.triggerA
      },
      operandB: {
        ...this.form.value.operandB,
        name: [...this.canParameters, ...this.signalParameters].find(
          param => param.canId === this.form.value.operandB?.canId
        )?.displayName,
        trigger: this.form.value.triggerB
      }
    };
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

    const parameters = [...this.canParameters, ...this.signalParameters];

    this.form.patchValue({
      ...parameter,
      operandA: parameters.find(({ canId }) => canId === parameter.operandA!.id),
      triggerA: parameter.operandA?.trigger,
      operandB: parameters.find(({ canId }) => canId === parameter.operandB!.id),
      triggerB: parameter.operandB?.trigger
    });

    this.cd.detectChanges();
  }

  public onChangeOperandValue({ value }: { value: Parameter }, field: string): void {
    const options = this.getFilteredGroupOptions(value.canId as number);

    this.operandOptions = {
      ...this.operandOptions,
      [field]: options
    };
  }

  ngOnInit(): void {
    super.ngOnInit();

    this.form.setValidators(this.atLeastOneTriggerChecked());
    this.setOperandOptions();
    this.observeFormChanges();
    if (this.isPCMXOrPCMR) {
      this.form.removeControl('reportType');
    }
  }

  ngOnDestroy(): void {
    super.ngOnDestroy();
  }

  public observeFormChanges(): void {
    this.form.valueChanges.pipe(takeUntil(this.unsubscribeAll)).subscribe(data => {
      const formData = {
        ...data,
        reportType: this.isPCMXOrPCMR ? 'none' : data.reportType,
        operandA: data.operandA && {
          id: data.operandA.canId,
          name: data.operandA.name,
          trigger: data.triggerA
        },
        operandB: data.operandB && {
          id: data.operandB.canId,
          name: data.operandB.name,
          trigger: data.triggerB
        }
      };

      delete formData.triggerA;
      delete formData.triggerB;
      this.formUpdated.emit(formData);
    });
  }

  private setOperandOptions(): void {
    this.operandGroupOptions = [
      {
        label: 'CAN Parameters',
        items: this.canParameters.filter(item => item.userVisible && item.valueType == 'Numeric')
      },
      {
        label: 'Super Signal Parameters',
        items: this.signalParameters.filter(item => item.userVisible && item.valueType == 'Numeric')
      }
    ];

    this.operandOptions = {
      operandA: this.parameter ? this.getFilteredGroupOptions(this.parameter.operandB!.id) : this.operandGroupOptions,
      operandB: this.parameter ? this.getFilteredGroupOptions(this.parameter.operandA!.id) : this.operandGroupOptions
    };

    this.cd.detectChanges();
  }

  private getFilteredGroupOptions(id: number): DropdownGroupOption<Parameter>[] {
    return this.operandGroupOptions.map(group => ({
      ...group,
      items: group.items.filter(option => option.canId !== id)
    }));
  }

  protected updateFormValidations(): void {
    switch (this.deviceType) {
      case DEVICE_TYPES.PCMR:
        this.addValidatorsToControl('displayName', Validators.pattern('^[a-zA-Z0-9_]+$'));
        break;
      case DEVICE_TYPES.PCMX:
        this.addValidatorsToControl('displayName', Validators.pattern('^[a-zA-Z0-9_/]+$'));
        this.addValidatorsToControl('parameterGroup', Validators.pattern('^[a-zA-Z0-9_/]+$'));
        break;
    }
  }
}
