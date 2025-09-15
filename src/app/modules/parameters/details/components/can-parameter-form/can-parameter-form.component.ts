import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output
} from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, ValidatorFn, Validators } from '@angular/forms';
import {
  CellClassParams,
  CellKeyDownEvent,
  GridApi,
  GridOptions,
  GridReadyEvent,
  ICellRendererParams,
  RowNode
} from 'ag-grid-community';
import { InputSwitchOnChangeEvent } from '@cnh/design-system/kit/components/inputswitch';
import { InputCellRendererComponent } from '../../../../../shared/ui/ag-grid/components/cell-renderer/input-cell-renderer/input-cell-renderer.component';
import {
  CellRendererEvent,
  CheckboxChangeEvent,
  IconActionsCellRendererParams
} from '@interfaces/cell-renderer.interface';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { CPMValidators } from '../../../../../shared/validators/validators';
import {
  COUNT_CONDITIONS,
  INPUT_TYPES,
  LINES,
  PARAMETER_GROUPS,
  REPORT_TYPES,
  VISIBILITY_STATUSES
} from '@constants/parameters.constants';
import {
  MultipleValues,
  MultipleValuesMapped,
  Parameter,
  EngineeredValue,
  HistValue
} from '../../../services/parameters.models';
import { Subject } from 'rxjs';
import { InputNumberCellEditorComponent } from '../../../../../shared/ui/ag-grid/components/cell-renderer/input-number-cell-editor/input-number-cell-editor.component';
import { ParametersTypes } from '@interfaces/general.interface';
import { EncodedValuesGridRow } from '@interfaces/grid.interface';
import { EDITABLE_GRID_CONFIG } from '@constants/grid.constants';
import { ParametersService } from '../../../services/parameters.service';
import { takeUntil } from 'rxjs/operators';
import { MessageService } from 'primeng/api';
import { getMessageDisplayTime } from 'src/app/utils/utils';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { getConvertedHistValues } from 'src/app/modules/profiles/profiles-utils/profiles-utils';

@Component({
  selector: 'cpm-can-parameter-form',
  templateUrl: './can-parameter-form.component.html',
  styleUrls: ['./can-parameter-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CanParameterFormComponent implements OnInit, OnDestroy {
  public tooltip: string = '';
  public reportTypes = REPORT_TYPES;
  @Input() editMode: boolean = false;
  @Input() modal: boolean = false;
  @Input() allowEditUserVisible: boolean = false;
  protected _deviceType!: string;
  get deviceType(): string {
    return this._deviceType;
  }
  @Input() set deviceType(value: string) {
    if (value !== DEVICE_TYPES.CM1X) {
      this.reportTypes = this.reportTypes.filter(type => type.value !== 'mavg');
    } else {
      if (this.form.get('reportType')?.value === 'mavg') {
        this.addMinAndMaxSamples();
      }
    }
    this._deviceType = value;
    this.updateStartbit();
  }
  @Output() formUpdated = new EventEmitter<Parameter>();
  public parametersTypes: ParametersTypes = PARAMETERS_TYPES;
  public visibilityStatuses = VISIBILITY_STATUSES;
  public lines = LINES;
  public countCondition = COUNT_CONDITIONS;
  public inputTypes = INPUT_TYPES;
  public engineeredValues = [{}];
  public histValues = [{}];
  public parameterGroups: string[] = PARAMETER_GROUPS;
  public encodedValues = [{}];
  public startBitRange: { [key: string]: any } = { min: 0, max: null };
  public form: UntypedFormGroup = new UntypedFormGroup({
    complexIo: new UntypedFormControl(false),
    artifactId: new UntypedFormControl(null),
    name: new UntypedFormControl(null, [Validators.required]),
    displayName: new UntypedFormControl(null),
    familyCode: new UntypedFormControl(null, [
      Validators.required,
      CPMValidators.noWhitespace,
      Validators.pattern('^[a-zA-Z0-9_/]+$')
    ]),
    line: new UntypedFormControl(null, [Validators.required]),
    condition: new UntypedFormControl(''),
    value: new UntypedFormControl(0),
    parameterType: new UntypedFormControl(this.parametersTypes.can),
    parameterGroup: new UntypedFormControl(null, [Validators.required]),
    reportType: new UntypedFormControl(null, [Validators.required]),
    visibility: new UntypedFormControl('ALWAYS'),
    userVisible: new UntypedFormControl(false),
    isag: new UntypedFormControl(false),
    measurementTypeEditable: new UntypedFormControl(false),
    mhVisible: new UntypedFormControl(false),
    dashboard: new UntypedFormControl(false),
    confidential: new UntypedFormControl(false),
    canmsgid: new UntypedFormControl('', [Validators.required, CPMValidators.hexadecimal]),
    canmsgidmask: new UntypedFormControl('00FFFFFF', [
      Validators.required,
      CPMValidators.hexadecimal,
      CPMValidators.exactLength(8)
    ]),
    datafilter: new UntypedFormControl('0000000000000000', [CPMValidators.hexadecimal]),
    datafiltermask: new UntypedFormControl('0000000000000000', [CPMValidators.hexadecimal]),
    resolution: new UntypedFormControl(0, [Validators.required]),
    offset: new UntypedFormControl(0, [Validators.required]),
    startbit: new UntypedFormControl(0, [Validators.required]),
    bitlen: new UntypedFormControl(8, [Validators.required]),
    min: new UntypedFormControl(0, [Validators.required]),
    max: new UntypedFormControl(0, [Validators.required]),
    intel: new UntypedFormControl(false),
    signed: new UntypedFormControl(false),
    enablePGNRequest: new UntypedFormControl(false),
    pgnRequestPeriodMs: new UntypedFormControl({
      value: 0,
      disabled: true
    }),
    valueType: new UntypedFormControl('Numeric'),
    samplingPeriod: new UntypedFormControl(1000),
    txPeriodSec: new UntypedFormControl(60),
    unitCode: new UntypedFormControl(null),
    dlc: new UntypedFormControl(8),
    inputType: new UntypedFormControl(
      {
        value: null,
        disabled: true
      },
      [Validators.required]
    ),
    encodedValues: new UntypedFormControl({}),
    displayUnitCodes: new UntypedFormControl({}),
    engineeredValues: new UntypedFormControl(null),
    histValues: new UntypedFormControl(null)
  });
  public familyCodes: string[] = [];
  public filteredFamilyCodes!: string[];
  protected encodedValuesGridApi!: GridApi;
  public encodedValuesGridConfig: GridOptions = {
    ...EDITABLE_GRID_CONFIG,
    onCellKeyDown: (params: CellKeyDownEvent) => {
      this.updateGridData(params, 'encodedValues');
    },
    onGridReady: (event: GridReadyEvent) => {
      this.encodedValuesGridApi = event.api;
    },
    defaultColDef: {
      ...EDITABLE_GRID_CONFIG.defaultColDef,
      cellRendererParams: (params: ICellRendererParams) => ({
        options: {
          type: params.colDef?.field === 'label' ? 'text' : 'number',
          placeholder: params.colDef?.field === 'label' ? 'Enter label name' : 'Enter any number'
        }
      })
    },
    columnDefs: [
      {
        headerName: 'Label',
        cellEditor: 'agTextCellEditor',
        cellRenderer: InputCellRendererComponent,
        field: 'label',
        width: 320
      },
      {
        headerName: 'Value',
        field: 'value',
        cellRenderer: InputCellRendererComponent,
        cellEditor: InputNumberCellEditorComponent,
        width: 260
      },
      {
        ...EDITABLE_GRID_CONFIG.columnDefs![0],
        cellRendererParams: {
          actions: [
            {
              iconName: 'trash-2',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                params?.api.applyTransaction({ remove: [params?.node.data] });
                const rowData: MultipleValuesMapped[] = [];
                params?.api.forEachNode((node: RowNode) => {
                  rowData.push(node.data);
                });
                this.encodedValues = rowData;
                this.updateEncodedValues(params as IconActionsCellRendererParams);
              },
              tooltip: {
                text: 'Delete',
                positionLeft: -15
              }
            }
          ]
        }
      }
    ]
  };
  protected unsubscribeAll: Subject<void> = new Subject();
  protected engineeredValuesGridApi!: GridApi;
  protected histValuesGridApi!: GridApi;
  protected displayUnitCodes: MultipleValues = {};
  public engineeredValuesGridConfig: GridOptions = {
    ...EDITABLE_GRID_CONFIG,
    onCellKeyDown: (params: CellKeyDownEvent) => {
      this.updateGridData(params, 'engineeredValues');
    },
    onGridReady: (event: GridReadyEvent) => {
      this.engineeredValuesGridApi = event.api;
    },
    defaultColDef: {
      ...EDITABLE_GRID_CONFIG.defaultColDef,
      sortable: true,
      cellRendererParams: {
        options: {
          type: 'number',
          placeholder: 'Enter any number'
        }
      }
    },
    columnDefs: [
      {
        headerName: 'Raw Value',
        field: 'rawValue',
        cellRenderer: InputCellRendererComponent,
        cellEditor: InputNumberCellEditorComponent,
        width: 320
      },
      {
        headerName: 'Physical Value',
        field: 'engineeredValue',
        cellRenderer: InputCellRendererComponent,
        cellEditor: InputNumberCellEditorComponent,
        width: 260
      },
      {
        ...EDITABLE_GRID_CONFIG.columnDefs![0],
        cellRendererParams: {
          actions: [
            {
              iconName: 'trash-2',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                params?.api.applyTransaction({ remove: [params?.node.data] });
                const rowData: EngineeredValue[] = [];
                params?.api.forEachNode((node: RowNode) => {
                  rowData.push(node.data);
                });
                this.engineeredValues = rowData;
                this.form.patchValue({ engineeredValues: rowData });
              },
              tooltip: {
                text: 'Delete',
                positionLeft: -15
              }
            }
          ]
        }
      }
    ]
  };

  public histValuesGridConfig: GridOptions = {
    ...EDITABLE_GRID_CONFIG,
    onCellKeyDown: (params: CellKeyDownEvent) => {
      this.updateGridData(params, 'histValues');
    },
    onGridReady: (event: GridReadyEvent) => {
      this.histValuesGridApi = event.api;
    },
    defaultColDef: {
      ...EDITABLE_GRID_CONFIG.defaultColDef,
      sortable: true,
      cellRendererParams: {
        options: {
          type: 'number',
          placeholder: 'Enter a positive number'
        }
      }
    },
    columnDefs: [
      {
        headerName: 'Start Value',
        field: 'start',
        cellRenderer: InputCellRendererComponent,
        cellEditor: InputNumberCellEditorComponent,
        width: 320
      },
      {
        headerName: 'End Value',
        field: 'end',
        cellRenderer: InputCellRendererComponent,
        cellEditor: InputNumberCellEditorComponent,
        width: 260
      },
      {
        ...EDITABLE_GRID_CONFIG.columnDefs![0],
        cellRendererParams: {
          actions: [
            {
              iconName: 'trash-2',
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                params?.api.applyTransaction({ remove: [params?.node.data] });
                const rowData: HistValue[] = [];
                params?.api.forEachNode((node: RowNode) => {
                  rowData.push(node.data);
                });
                this.histValues = rowData;

                this.form.patchValue({ histValues: getConvertedHistValues(this.histValues) });
              },
              tooltip: {
                text: 'Delete',
                positionLeft: -15
              }
            }
          ]
        }
      }
    ]
  };
  protected _parameter!: Parameter;

  constructor(
    protected cd: ChangeDetectorRef,
    protected parametersService: ParametersService,
    protected messageService: MessageService
  ) {}

  get isPCMXOrPCMRDevice(): boolean {
    return this.deviceType === DEVICE_TYPES.PCMX || this.deviceType === DEVICE_TYPES.PCMR;
  }

  get isPCMRDevice(): boolean {
    return this.deviceType === DEVICE_TYPES.PCMR;
  }

  get isReportTypeCount(): boolean {
    const { reportType } = this.form.value;

    return reportType === 'count' && (!this.deviceType || this.isPCMDevice);
  }

  get isReportTypeHist(): boolean {
    const { reportType } = this.form.value;

    return reportType === 'histogram' && (!this.deviceType || this.isPCMDevice);
  }

  get parameter(): Parameter {
    return this._parameter;
  }

  get isPCMDevice(): boolean {
    return !!this.deviceType && [DEVICE_TYPES.PCM, DEVICE_TYPES.PCMF].includes(this.deviceType);
  }

  @Input() set parameter(parameter: Parameter | null) {
    if (!parameter) {
      return;
    }

    this.reportTypes = this.reportTypes.filter(type => type.value !== 'mavg');

    this.encodedValues = Object.keys(parameter.encodedValues!).length
      ? this.getEncodedValues(parameter.encodedValues as MultipleValues)
      : [{}];
    this.displayUnitCodes = parameter.displayUnitCodes as MultipleValues;

    this._parameter = parameter;

    if (parameter.enablePGNRequest) {
      this.form.controls.pgnRequestPeriodMs.enable();
    }

    if (!!parameter.engineeredValues && parameter.engineeredValues.length > 0) {
      this.onChangeComplexIO({ checked: true } as InputSwitchOnChangeEvent);
      this.engineeredValues = JSON.parse(JSON.stringify(parameter.engineeredValues));
    }

    if (parameter.histValues) {
      this.histValues = JSON.parse(parameter.histValues).hist_values;
    }

    this.form.patchValue(parameter);

    if (parameter.inputType === 'BATTERY_VOLTAGE' || parameter.inputType === 'GPS_SPEED') {
      this.form.controls.startbit.setValue(0);
      this.form.controls.startbit.disable();
      this.form.value.startbit = this.form.controls.startbit.value;
    }

    this.cd.detectChanges();
  }

  ngOnInit(): void {
    if (!this.parameter) {
      this.reportTypes = this.reportTypes.filter(type => type.value !== 'mavg');
    }
    this.form.get('reportType')?.valueChanges.subscribe(reportType => {
      if (reportType === 'mavg') {
        this.addMinAndMaxSamples();
      } else {
        this.form.removeControl('minSamples');
        this.form.removeControl('maxSamples');
      }
    });

    if (this.allowEditUserVisible) {
      this.tooltip = 'Cannot set User Visible to false. Please unlink this parameter from the Duty Profile first.';
      this.form.controls.userVisible.disable();
    }

    if (this.deviceType && !this.isPCMDevice) {
      this.form.removeControl('condition');
      this.form.removeControl('value');
    }

    this.updateFormValidations();
    this.observeFormChanges();
    this.getFamilyCodes();
  }

  updateReportTypeError(): void {
    const valueType = this.form.get('valueType')?.value;
    const reportType = this.form.get('reportType')?.value;

    const reportTypeControl = this.form.get('reportType');

    if (valueType === 'Text' && reportType !== 'last') {
      reportTypeControl?.setErrors({
        ...reportTypeControl.errors,
        invalidReportTypeForText: true
      });
    } else if (reportTypeControl?.hasError('invalidReportTypeForText')) {
      const errors = { ...reportTypeControl.errors };
      delete errors['invalidReportTypeForText'];

      // Set remaining errors or clear if empty
      reportTypeControl.setErrors(Object.keys(errors).length > 0 ? errors : null);
    }
  }

  public searchFamilyCodes({ query }: { query: string }) {
    this.filteredFamilyCodes = this.familyCodes.filter(
      item => item && item.toLowerCase().includes(query.trim().toLowerCase())
    );
  }

  public addMinAndMaxSamples() {
    if (!this.form.get('minSamples')) {
      this.form.addControl('minSamples', new UntypedFormControl(1, [Validators.required, Validators.min(1)]));
    }
    if (!this.form.get('maxSamples')) {
      this.form.addControl('maxSamples', new UntypedFormControl(1, [Validators.required, Validators.min(1)]));
    }
  }

  public onReportTypeChange(event: any) {
    if (event.value === 'mavg') {
      this.addMinAndMaxSamples();
    } else if (event.value !== 'count') {
      this.form.patchValue({ value: 0 });
      this.form.patchValue({ condition: '' });
    } else if (event.value !== 'histogram') {
      this.form.patchValue({ histValues: '' });
    }
    this.cd.detectChanges();
  }

  public updateNumericField({ value }: { value: number }, field: string): void {
    this.form.patchValue({ [field]: value });
  }

  public getEncodedValues(values: MultipleValues): EncodedValuesGridRow[] {
    return Object.entries(values).map(([value, label]) => ({ label, value: Number(value) }));
  }

  public updateGridData(params: CellKeyDownEvent, gridName: string): void {
    if (!params.event) {
      return;
    }

    const rowData = params.node.data;

    rowData[params.column.getColId()] = (<HTMLInputElement>params.event.target).value;
    params.node.setData(rowData);

    if (gridName === 'encodedValues') {
      this.encodedValues[params.rowIndex!] = rowData;
      this.updateEncodedValues(params);
    } else if (gridName === 'engineeredValues') {
      this.engineeredValues[params.rowIndex!] = rowData;
      this.form.patchValue({ engineeredValues: this.engineeredValues });
    } else {
      this.histValues[params.rowIndex!] = rowData;
      this.form.patchValue({ histValues: getConvertedHistValues(this.histValues) });
    }

    this.cd.detectChanges();
  }

  public onChangeComplexIO(event: InputSwitchOnChangeEvent) {
    const optionalFields: string[] = ['bitlen', 'resolution', 'offset'];

    if (event.checked) {
      optionalFields.forEach(control => {
        this.form.controls[control].removeValidators(Validators.required);
        this.form.controls[control].markAsPristine();
        this.form.controls[control].updateValueAndValidity();
      });
      this.form.controls.inputType.enable();
      this.form.patchValue({ engineeredValues: this.engineeredValues });
      if (this.deviceType === DEVICE_TYPES.CM1X || this.deviceType === undefined)
        this.reportTypes = [...this.reportTypes, { label: 'Mavg', value: 'mavg' }];
    } else {
      optionalFields.forEach(control => {
        this.form.controls[control].addValidators(Validators.required);
        this.form.controls[control].updateValueAndValidity();
      });
      this.form.controls.inputType.disable();
      this.form.patchValue({ engineeredValues: null });
      this.reportTypes = this.reportTypes.filter(type => type.value !== 'mavg');
    }

    this.onChangeInputType({ value: this.form.value.inputType });
  }

  public updateEncodedValues(params: IconActionsCellRendererParams | CellKeyDownEvent): void {
    const encodedValues: MultipleValues = {};

    params.api.forEachNode((node: RowNode) => {
      if (node.data.value || node.data.label) {
        encodedValues[typeof node.data.value === 'number' || node.data.value ? node.data.value : ''] = node.data.label;
      }
    });

    this.form.patchValue({ encodedValues });
    this.cd.detectChanges();
  }

  public updateUnitCodes(event: Event, field: string): void {
    const displayUnitCodes = { ...this.form.value.displayUnitCodes };

    if (!(<HTMLInputElement>event.target).value) {
      const { [field]: deletedField, ...newUnitCodes } = displayUnitCodes;

      this.form.patchValue({ displayUnitCodes: newUnitCodes });
      this.displayUnitCodes = newUnitCodes;
    } else {
      displayUnitCodes[field] = (<HTMLInputElement>event.target).value;

      this.form.patchValue({ displayUnitCodes });
      this.displayUnitCodes = displayUnitCodes;
    }
  }

  public validateHistValues(): void {
    this.histValuesGridApi.setDefaultColDef({
      ...this.histValuesGridConfig!.defaultColDef,
      cellRendererParams: (params: ICellRendererParams) => ({
        options: {
          type: 'number',
          placeholder: params.colDef?.field === 'start' ? 'Enter start value' : 'Enter end value',
          tooltip: typeof params.value !== 'number' ? 'This field should not be empty' : '',
          tooltipStyleClass: 'ag-tooltip-error'
        }
      }),
      cellClass: params => [
        'ag-cell-full-width',
        'ag-cell-border',
        `${typeof params.value !== 'number' ? 'ag-cell-error' : ''}`
      ]
    });

    const histValues: HistValue[] = [];

    this.histValuesGridApi.forEachNode(node => {
      node.data.start = parseInt(node.data.start);
      node.data.end = parseInt(node.data.end);
      histValues.push(node.data);
    });

    this.histValuesGridApi.setRowData(histValues);

    const invalid: boolean = histValues.some(
      (node: any) => typeof node.start !== 'number' || typeof node.end !== 'number'
    );

    this.form.controls.histValues.setErrors(invalid ? { invalid: true } : null);
  }

  public validateEngineeredValues(): void {
    this.engineeredValuesGridApi.setDefaultColDef({
      ...this.encodedValuesGridConfig!.defaultColDef,
      cellRendererParams: (params: ICellRendererParams) => ({
        options: {
          type: 'number',
          placeholder: params.colDef?.field === 'rawValue' ? 'Enter raw value' : 'Enter physical value',
          tooltip: typeof params.value !== 'number' ? 'This field should not be empty' : '',
          tooltipStyleClass: 'ag-tooltip-error'
        }
      }),
      cellClass: params => [
        'ag-cell-full-width',
        'ag-cell-border',
        `${typeof params.value !== 'number' ? 'ag-cell-error' : ''}`
      ]
    });

    const engineeredValues: EngineeredValue[] = [];

    this.engineeredValuesGridApi.forEachNode(node => {
      node.data.engineeredValue = parseInt(node.data.engineeredValue);
      node.data.rawValue = parseInt(node.data.rawValue);
      engineeredValues.push(node.data);
    });

    this.engineeredValuesGridApi.setRowData(engineeredValues);

    const invalid: boolean = engineeredValues.some(
      (node: any) => typeof node.rawValue !== 'number' || typeof node.engineeredValue !== 'number'
    );

    this.form.controls.engineeredValues.setErrors(invalid ? { invalid: true } : null);
  }

  public onChangePGNRequest(event: CheckboxChangeEvent) {
    if (event.checked) {
      this.form.controls.pgnRequestPeriodMs.enable();
    } else {
      this.form.controls.pgnRequestPeriodMs.disable();
    }
  }

  public onChangeValueType(type: string) {
    if (type === 'Text') {
      this.form.patchValue({ encodedValues: {}, displayUnitCodes: {} });
    } else {
      const encodedValues: MultipleValues = {};

      this.encodedValues.forEach((node: MultipleValues) => {
        if (node.value || node.label) {
          encodedValues[node.value || ''] = node.label || '';
        }
      });

      this.form.patchValue({ encodedValues, displayUnitCodes: this.displayUnitCodes });
    }
  }

  public onNumericTypeChange(event: any): void {
    const selectedValue = event.value;
    this.form.patchValue({ numericType: selectedValue });
    this.form.get('type')?.markAsDirty();
  }

  public validateEncodedValues(): void {
    this.encodedValuesGridApi.setDefaultColDef({
      ...this.encodedValuesGridConfig!.defaultColDef,
      cellRendererParams: (params: ICellRendererParams) => ({
        options: {
          type: params.colDef?.field === 'label' ? 'text' : 'number',
          placeholder: params.colDef?.field === 'label' ? 'Enter label name' : 'Enter any number',
          tooltip: this.isCellEmpty(params) ? 'This field should not be empty' : '',
          tooltipStyleClass: 'ag-tooltip-error'
        }
      }),
      cellClass: params => [
        'ag-cell-full-width',
        'ag-cell-border',
        `${this.isCellEmpty(params) ? 'ag-cell-error' : ''}`
      ]
    });

    const rowData: MultipleValuesMapped[] = [];

    this.encodedValuesGridApi.forEachNode((node: RowNode) => {
      if (!isNaN(node.data.value)) {
        node.data.value = parseInt(node.data.value);
      }
      rowData.push(node.data);
    });

    this.encodedValues = rowData;
    this.encodedValuesGridApi.setRowData(rowData);

    let invalid: boolean = this.encodedValues.some((node: EncodedValuesGridRow) => {
      if (node.label === undefined && node.value === undefined) {
        return false;
      } else {
        return (!node.label && node.value !== undefined) || (node.label && node.value === undefined);
      }
    });

    this.form.controls.encodedValues.setErrors(invalid ? { invalid: true } : null);
  }

  public validateForm(): void {
    this.form.markAllAsTouched();

    Object.values(this.form.controls).forEach(control => {
      control.markAsDirty();
    });
    this.updateReportTypeError();

    if (this.form.value.valueType === 'Numeric') {
      this.validateEncodedValues();
    }

    if (this.form.get('complexIo')?.value) {
      this.validateEngineeredValues();
    }

    if (
      this.form.value.parameterType === this.parametersTypes.can &&
      this.form.value.reportType === 'histogram' &&
      (!this.deviceType || [DEVICE_TYPES.PCM, DEVICE_TYPES.PCMF].includes(this.deviceType))
    ) {
      this.validateHistValues();
    }

    if (this.form.hasError('atLeastOneTriggerChecked')) {
      this.showErrorMessage('At least one of the operand trigger should be checked.');
    }

    this.cd.detectChanges();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public onChangeInputType({ value }: { value: string }): void {
    if (value === 'BATTERY_VOLTAGE' || value === 'GPS_SPEED') {
      this.form.controls.startbit.setValue(0);
      this.form.controls.startbit.disable();
      this.form.value.startbit = this.form.controls.startbit.value;
      this.cd.detectChanges();
      return;
    }

    this.form.controls.startbit.enable();
    this.form.controls.startbit.setValue(0);
  }

  private updateStartbit(): void {
    if (this.deviceType !== undefined && !this.isPCMXOrPCMRDevice) {
      if (!this.form.get('complexIo')?.value) {
        this.startBitRange = { min: 0, max: null };
        this.form.controls.startbit?.setValidators(Validators.required);
      } else {
        this.startBitRange = { min: 0, max: 7 };
        this.form.controls.startbit?.addValidators(Validators.max(7));
      }
    }
  }
  private isCellEmpty(params: ICellRendererParams | CellClassParams): boolean {
    const isLabelEmpty = !params.data.label && params.data.value;
    const isValueEmpty = params.data.label && params.data.value === undefined;
    return isLabelEmpty || isValueEmpty;
  }

  private getFamilyCodes(): void {
    this.parametersService
      .getFamilyCodes()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(data => {
        this.familyCodes = data;
      });
  }

  public observeFormChanges(): void {
    this.form.valueChanges.pipe(takeUntil(this.unsubscribeAll)).subscribe(data => {
      //Temp Solution
      data.startbit = this.form.controls.startbit?.value;
      data.userVisible = this.form.controls.userVisible?.value;

      this.formUpdated.emit(data);
    });
  }

  private showErrorMessage(summary: string, detail?: string): void {
    this.messageService.add({
      key: 'parameter-toast',
      severity: 'error',
      contentStyleClass: 'toast-message-only',
      life: getMessageDisplayTime(summary),
      summary,
      detail
    });
  }

  protected updateFormValidations(): void {
    switch (this.deviceType) {
      case DEVICE_TYPES.PCMR:
        this.addValidatorsToControl('canmsgid', CPMValidators.exactLength(8));
        this.addValidatorsToControl('name', Validators.pattern('^[a-zA-Z0-9_]+$'));
        this.addValidatorsToControl('bitlen', Validators.min(1));
        this.addValidatorsToControl('bitlen', Validators.max(64));
        this.startBitRange = { min: 0, max: 14280 };
        this.form.controls.startbit.setValidators(Validators.required);
        break;

      case DEVICE_TYPES.PCMX:
        this.addValidatorsToControl('name', Validators.pattern('^[a-zA-Z0-9_/]+$'));
        this.addValidatorsToControl('samplingPeriod', Validators.min(100));
        this.addValidatorsToControl('bitlen', Validators.min(0));
        this.addValidatorsToControl('parameterGroup', Validators.pattern('^[a-zA-Z0-9_/]+$'));
        this.addValidatorsToControl('displayName', Validators.required);
        this.startBitRange = { min: 0, max: null };
        this.form.controls.startbit.setValidators(Validators.required);
        break;
    }
  }

  protected addValidatorsToControl(controlName: string, validators: ValidatorFn): void {
    const control = this.form.get(controlName);
    if (control) {
      control.addValidators(validators);
      control.updateValueAndValidity();
    }
  }
}
