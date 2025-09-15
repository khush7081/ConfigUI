import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Parameter } from '../../services/parameters.models';
import { ActivatedRoute, Router } from '@angular/router';
import { CanParameterFormComponent } from '../components/can-parameter-form/can-parameter-form.component';
import { ParametersService } from '../../services/parameters.service';
import { Subscription } from 'rxjs';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import { CAN_PARAMETER_BREADCRUMBS, SIGNAL_PARAMETER_BREADCRUMBS } from '@constants/breadcrumbs.constants';
import { DomainType, PARAMETERS_TYPES } from '@constants/general.constants';
import { ParametersTypes } from '@interfaces/general.interface';
import { SignalParameterFormComponent } from '../components/signal-parameter-form/signal-parameter-form.component';
import { getMessageDisplayTime } from '../../../../utils/utils';

@Component({
  selector: 'cpm-create-parameter',
  templateUrl: './create-parameter.component.html',
  styleUrls: ['./create-parameter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateParameterComponent implements OnInit, OnDestroy {
  @ViewChild('parameterForm', { static: false }) parameterForm!:
    | CanParameterFormComponent
    | SignalParameterFormComponent;
  public breadcrumbs!: MenuItem[];
  public currentParameterType!: string;
  public currentParameterTypeName!: string;
  public parameterTypes: ParametersTypes = PARAMETERS_TYPES;
  private parameter!: Parameter;
  private parameterSubscription: Subscription | undefined;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private parametersService: ParametersService,
    private messageService: MessageService,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentParameterType = this.route.snapshot.params.type.toUpperCase();

    if (this.currentParameterType !== PARAMETERS_TYPES.can && this.currentParameterType !== PARAMETERS_TYPES.signal) {
      this.router.navigate(['/not-found']);
    }

    this.currentParameterTypeName = this.currentParameterType === this.parameterTypes.can ? 'CAN' : 'Super Signal';
    this.breadcrumbs =
      this.currentParameterType === this.parameterTypes.can ? CAN_PARAMETER_BREADCRUMBS : SIGNAL_PARAMETER_BREADCRUMBS;
  }

  public updateParameterData(parameter: Parameter): void {
    this.parameter = parameter;
  }

  public onCancel(): void {
    this.router.navigate([`/parameters/${this.currentParameterType.toLowerCase()}`]);
  }

  public createParameter(): void {
    this.cd.detectChanges();
    this.parameterForm.validateForm();

    if (this.parameterForm.form.invalid) {
      return;
    }

    this.parameterSubscription = this.parametersService
      .createCanParameterTemplates([
        {
          ...this.parameter,
          domain: DomainType.ag
        }
      ])
      .subscribe(([data]) => {
        setTimeout(() => {
          const message = `New ${this.currentParameterTypeName} Parameter ${data.name} has been created!`;

          this.messageService.add({
            key: 'parameters-toast-message',
            severity: 'success',
            summary: message,
            life: getMessageDisplayTime(message)
          });
        });
        this.onCancel();
      });
  }

  ngOnDestroy(): void {
    this.parameterSubscription?.unsubscribe();
  }
}
