import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import { forkJoin } from 'rxjs';
import { ParameterTemplate, ParameterTemplateMappingRequest } from '../../services/parameters-template.models';
import { Parameter } from '../../services/parameters.models';
import { ParametersService } from '../../services/parameters.service';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { CAN_TEMPLATE_BREADCRUMBS, SIGNAL_TEMPLATE_BREADCRUMBS } from '@constants/breadcrumbs.constants';
import { ParametersTypes } from '@interfaces/general.interface';
import { getMessageDisplayTime } from '../../../../utils/utils';
import { mergeMap } from 'rxjs/operators';

@Component({
  selector: 'cpm-edit-template',
  templateUrl: './edit-template.component.html',
  styleUrls: ['../create-template/create-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditTemplateComponent implements OnInit {
  private templateId: number = 0;
  public templateName: string = '';
  public breadcrumbs!: MenuItem[];
  public parameter: Parameter | null = null;
  public currentParameterType!: string;
  public currentParameterTypeName!: string;
  public parameterTypes: ParametersTypes = PARAMETERS_TYPES;
  public templateForm: UntypedFormGroup = new UntypedFormGroup({
    templateName: new UntypedFormControl(null, [Validators.required]),
    description: new UntypedFormControl(null),
    parameters: new UntypedFormControl([], [Validators.required])
  });

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private parametersService: ParametersService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeEditTemplateData();

    this.initEditTemplateForm();
  }

  private initializeEditTemplateData() {
    const { type, id } = this.route.snapshot.params;
    this.currentParameterType = type.toUpperCase();

    if (this.currentParameterType !== PARAMETERS_TYPES.can && this.currentParameterType !== PARAMETERS_TYPES.signal) {
      this.router.navigate(['/not-found']);
    }
    this.templateId = Number(id);
  }

  private initEditTemplateForm() {
    this.currentParameterTypeName = this.currentParameterType === this.parameterTypes.can ? 'CAN' : 'Super Signal';
    this.breadcrumbs =
      this.currentParameterType === this.parameterTypes.can ? CAN_TEMPLATE_BREADCRUMBS : SIGNAL_TEMPLATE_BREADCRUMBS;

    forkJoin([
      this.parametersService.getTemplateById(this.templateId),
      this.parametersService.getTemplateParameterByTemplateId(this.templateId)
    ]).subscribe(([parameterTemplate, parameters]) => {
      this.templateForm.setValue({
        templateName: parameterTemplate.name,
        description: parameterTemplate.description == undefined ? '' : parameterTemplate.description,
        parameters: parameters
      });
      this.templateName = parameterTemplate.name;
      this.cd.detectChanges();
    });
  }

  public onEditTemplateCancel(): void {
    this.router.navigate([`parameters/${this.currentParameterType.toLowerCase()}/templates`]);
  }

  public saveEditTemplate(): void {
    if (this.templateForm.value.parameters.length === 0) {
      this.showErrorMessage('The template cannot be empty', 'Please add at least one parameter to edit a template');
      return;
    }
    this.templateForm.markAllAsTouched();
    Object.values(this.templateForm.controls).forEach(control => {
      control.markAsDirty();
    });
    if (this.templateForm.invalid) {
      return;
    }

    this.processEditTemplate();
  }

  private showErrorMessage(summary: string, detail: string): void {
    this.messageService.add({
      key: 'template-toast',
      severity: 'error',
      summary,
      detail,
      life: getMessageDisplayTime(`${summary} ${detail}`)
    });
  }

  private processEditTemplate() {
    const templateDetail: ParameterTemplate = {
      id: this.templateId,
      name: this.templateForm.value.templateName,
      description: this.templateForm.value.description,
      type: this.currentParameterType
    };
    const parameterIds: ParameterTemplateMappingRequest = {
      params: this.templateForm.value.parameters.map((parameter: Parameter) => parameter.id)
    };

    this.parametersService
      .updateCanTemplate(templateDetail)
      .pipe(mergeMap(() => this.parametersService.updateCanTemplateParameters(this.templateId, parameterIds)))
      .subscribe(() => {
        setTimeout(() => {
          const message = `Changes for Template ${this.templateForm.value.templateName} have been saved!`;

          this.messageService.add({
            key: 'can-template-msg',
            severity: 'success',
            life: getMessageDisplayTime(message),
            summary: message
          });
        });
        this.router.navigate([`parameters/${this.currentParameterType.toLowerCase()}/templates`]);
      });
  }
}
