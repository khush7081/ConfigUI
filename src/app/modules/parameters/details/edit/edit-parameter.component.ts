import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ParametersService } from '../../services/parameters.service';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import { CanParameterFormComponent } from '../components/can-parameter-form/can-parameter-form.component';
import { Subject } from 'rxjs';
import { CAN_PARAMETER_BREADCRUMBS, SIGNAL_PARAMETER_BREADCRUMBS } from '@constants/breadcrumbs.constants';
import { Parameter } from '../../services/parameters.models';
import { getMessageDisplayTime, isEqual } from '../../../../utils/utils';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { ParametersTypes } from '@interfaces/general.interface';
import { SignalParameterFormComponent } from '../components/signal-parameter-form/signal-parameter-form.component';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'cpm-edit-parameter',
  templateUrl: './edit-parameter.component.html',
  styleUrls: ['../create/create-parameter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditParameterComponent implements OnInit, OnDestroy {
  @ViewChild('parameterForm', { static: false }) parameterForm!:
    | CanParameterFormComponent
    | SignalParameterFormComponent;
  public breadcrumbs!: MenuItem[];
  public parameter: Parameter | null = null;
  public currentParameterType!: string;
  public currentParameterTypeName!: string;
  public parameterTypes: ParametersTypes = PARAMETERS_TYPES;
  private unsubscribeAll: Subject<void> = new Subject();
  private parameterFormData!: Parameter;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private readonly cd: ChangeDetectorRef,
    private parametersService: ParametersService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    const { type, id } = this.route.snapshot.params;
    this.currentParameterType = type.toUpperCase();

    if (this.currentParameterType !== PARAMETERS_TYPES.can && this.currentParameterType !== PARAMETERS_TYPES.signal) {
      this.router.navigate(['/not-found']);
    }

    this.getParameter(id);

    this.currentParameterTypeName = this.currentParameterType === this.parameterTypes.can ? 'CAN' : 'Super Signal';
    this.breadcrumbs =
      this.currentParameterType === this.parameterTypes.can ? CAN_PARAMETER_BREADCRUMBS : SIGNAL_PARAMETER_BREADCRUMBS;
  }

  public onCancel(): void {
    this.router.navigate([`/parameters/${this.currentParameterType.toLowerCase()}`]);
  }

  public updateParameterData(parameter: Parameter): void {
    this.parameterFormData = parameter;
  }

  public updateParameter(): void {
    this.cd.detectChanges();
    this.parameterForm.validateForm();

    if (this.parameterForm.form.invalid) {
      return;
    }

    const initialFormData: { [key: string]: any } = {};

    Object.keys(this.parameterFormData).forEach((field: string) => {
      const value = (this.parameter as { [key: string]: any })[field];

      initialFormData[field] = value === undefined ? null : value;
    });

    const isFormDataEquals: boolean = isEqual(
      { ...this.parameter, ...initialFormData },
      { ...this.parameter, ...this.parameterFormData }
    );

    if (this.parameterFormData.reportType !== 'mavg') {
      delete this.parameter?.minSamples;
      delete this.parameter?.maxSamples;
    }

    if (isFormDataEquals) {
      this.onCancel();
      return;
    }

    this.parametersService
      .updateCanParameterTemplates(this.parameter!.id as number, {
        ...this.parameter,
        ...this.parameterFormData,
        pgnRequestPeriodMs: this.parameterFormData.pgnRequestPeriodMs,
        inputType: this.parameterFormData.inputType,
        startbit: this.parameterFormData.startbit
      })
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(data => {
        setTimeout(() => {
          const message = `Changes for ${this.currentParameterTypeName} Parameter ${data.name} have been saved!`;

          this.messageService.add({
            key: 'can-list-parameters-msg',
            severity: 'success',
            summary: message,
            life: getMessageDisplayTime(message)
          });
        });
        this.onCancel();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  private getParameter(id: number): void {
    this.parametersService
      .getParameterTemplateById(id)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe((data: Parameter) => {
        this.parameter = data;
        this.cd.detectChanges();
      });
  }
}
