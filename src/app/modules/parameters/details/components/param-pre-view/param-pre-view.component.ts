import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { HistValue, MultipleValuesMapped, Parameter, ParameterFieldsMapped } from '../../../services/parameters.models';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { ParametersTypes } from '@interfaces/general.interface';
import { DISPLAY_UNIT_CODES, REPORT_TYPES, VISIBILITY_STATUSES } from '@constants/parameters.constants';
import { DEVICE_TYPES } from '@constants/profiles.constants';

@Component({
  selector: 'cpm-param-pre-view',
  templateUrl: './param-pre-view.component.html',
  styleUrls: ['./param-pre-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ParamPreViewComponent {
  public parametersTypes: ParametersTypes = PARAMETERS_TYPES;
  public displayUnitCodes: Record<string, string> = DISPLAY_UNIT_CODES;
  public isShowMoreBtnVisible: boolean = true;
  public histValues: HistValue[] = [];
  private _parameter!: Parameter & ParameterFieldsMapped;

  get parameter(): Parameter & ParameterFieldsMapped {
    return this._parameter;
  }
  @Input() reviewFormDataMode: boolean = false;
  @Input() modal: boolean = false;
  @Input() deviceType!: string;
  @Input() set parameter(param: Parameter) {
    if (param.histValues) {
      this.histValues = Array.isArray(param.histValues) ? param.histValues : JSON.parse(param.histValues!).hist_values;
    }
    const encodedValues: MultipleValuesMapped[] = param.encodedValues
      ? Object.entries(param.encodedValues).map(([value, label]) => ({
          label,
          value
        }))
      : [];

    const displayUnitCodes: MultipleValuesMapped[] = param.displayUnitCodes
      ? Object.entries(param.displayUnitCodes).map(([label, value]) => ({
          label,
          value
        }))
      : [];

    this.isShowMoreBtnVisible = encodedValues.length > 10;
    this._parameter = {
      ...param,
      displayUnitCodes,
      encodedValues,
      reportType: REPORT_TYPES.find(type => type.value === param.reportType)?.label || '',
      visibility: VISIBILITY_STATUSES.find(type => type.value === param.visibility)!.label
    };
  }

  get isDataTypeVisible(): boolean {
    return this.parameter.parameterType === this.parametersTypes.signal && this.isPCMXOrPCMR;
  }

  get getDataType(): string | undefined {
    if (!this.isDataTypeVisible) return;

    const defaultType = this.parameter.valueType === 'Numeric' ? 'Int32' : 'String';
    return this.parameter.type || defaultType;
  }
  get isPCMXOrPCMR(): boolean {
    return this.deviceType === DEVICE_TYPES.PCMX || this.deviceType === DEVICE_TYPES.PCMR;
  }

  get isCM1X(): boolean {
    return this.deviceType === DEVICE_TYPES.CM1X;
  }

  get isPCM(): boolean {
    return this.deviceType === DEVICE_TYPES.PCM || this.deviceType === DEVICE_TYPES.PCMF;
  }

  get isReportTypeCount(): boolean {
    return this.isReportType('Count');
  }

  get isReportTypeHist(): boolean {
    return this.isReportType('Histogram');
  }

  private isReportType(type: 'Count' | 'Histogram'): boolean {
    return (
      this.parameter?.parameterType === this.parametersTypes.can &&
      this.parameter.reportType === type &&
      (!this.deviceType || [DEVICE_TYPES.PCM, DEVICE_TYPES.PCMF].includes(this.deviceType))
    );
  }
}
