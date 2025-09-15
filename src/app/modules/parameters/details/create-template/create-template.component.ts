import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FilterModel } from '@interfaces/grid.interface';
import { MenuItem, MessageService } from 'primeng/api';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, mergeMap } from 'rxjs/operators';
import { ParameterTemplateMappingRequest, Templates } from '../../services/parameters-template.models';
import { Parameter } from '../../services/parameters.models';
import { ParametersService } from '../../services/parameters.service';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { CAN_TEMPLATE_BREADCRUMBS, SIGNAL_TEMPLATE_BREADCRUMBS } from '@constants/breadcrumbs.constants';
import { ParametersTypes } from '@interfaces/general.interface';
import { getMessageDisplayTime } from '../../../../utils/utils';

@Component({
  selector: 'cpm-create-template',
  templateUrl: './create-template.component.html',
  styleUrls: ['./create-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateTemplateComponent implements OnInit, OnDestroy {
  public templateForm: UntypedFormGroup = new UntypedFormGroup({
    templateName: new UntypedFormControl(null, [Validators.required]),
    description: new UntypedFormControl(null),
    parameters: new UntypedFormControl([], [Validators.required])
  });
  public detailsParameter!: Parameter;

  public externalGridModalFilters!: FilterModel;
  public searchValueChanged: Subject<string> = new Subject<string>();
  private createTemplateSubscription: Subscription | undefined;
  public breadcrumbs!: MenuItem[];
  public currentParameterType!: string;
  public currentParameterTypeName!: string;
  public parameterTypes: ParametersTypes = PARAMETERS_TYPES;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService,
    public parametersService: ParametersService,
    private cd: ChangeDetectorRef
  ) {}

  private _searchValue: string = '';

  get searchValue(): string {
    return this._searchValue;
  }

  set searchValue(value: string) {
    this.searchValueChanged.next(value);
    this._searchValue = value;
  }

  ngOnDestroy(): void {
    this.searchValueChanged.unsubscribe();
    if (this.createTemplateSubscription) {
      this.createTemplateSubscription.unsubscribe();
    }
  }

  ngOnInit() {
    this.initCreateTemplateForm();

    this.observeSearchValueModal();
  }

  private initCreateTemplateForm() {
    this.currentParameterType = this.route.snapshot.params.type.toUpperCase();

    if (this.currentParameterType !== PARAMETERS_TYPES.can && this.currentParameterType !== PARAMETERS_TYPES.signal) {
      this.router.navigate(['/not-found']);
    }

    this.currentParameterTypeName = this.currentParameterType === this.parameterTypes.can ? 'CAN' : 'Super Signal';
    this.breadcrumbs =
      this.currentParameterType === this.parameterTypes.can ? CAN_TEMPLATE_BREADCRUMBS : SIGNAL_TEMPLATE_BREADCRUMBS;
  }

  private observeSearchValueModal() {
    this.searchValueChanged.pipe(debounceTime(300)).subscribe(data => {
      this.externalGridModalFilters = {
        name: {
          filterType: 'text',
          type: 'contains',
          filter: data
        }
      };
      this.cd.detectChanges();
    });
  }

  public onCreateTemplateCancel(): void {
    this.router.navigate([`parameters/${this.currentParameterType.toLowerCase()}/templates`]);
  }

  public saveNewTemplate(): void {
    this.templateForm.markAllAsTouched();

    Object.values(this.templateForm.controls).forEach(control => {
      control.markAsDirty();
    });

    if (this.templateForm.value.parameters.length === 0) {
      this.showErrorMessage('The template cannot be empty', 'Please add at least one parameter to create a template');
      return;
    }

    if (this.templateForm.invalid) {
      return;
    }

    this.createTemplate();
  }

  private showErrorMessage(summary: string, detail: string): void {
    this.messageService.add({
      key: 'template-toast',
      severity: 'error',
      life: getMessageDisplayTime(`${summary} ${detail}`),
      summary,
      detail
    });
  }

  private createTemplate() {
    const templateDetail: Templates = {
      name: this.templateForm.value.templateName,
      description: this.templateForm.value.description,
      type: this.currentParameterType
    };

    const parameterIds: ParameterTemplateMappingRequest = {
      params: this.templateForm.value.parameters.map((parameter: Parameter) => parameter.id)
    };

    this.createTemplateSubscription = this.parametersService
      .postCanTemplate(templateDetail)
      .pipe(mergeMap(data => this.parametersService.updateCanTemplateParameters(data.id, parameterIds)))
      .subscribe(() => {
        setTimeout(() => {
          const message = `New ${this.currentParameterTypeName} Template ${templateDetail.name} has been created!`;

          this.messageService.add({
            key: 'can-template-msg',
            severity: 'success',
            summary: message,
            life: getMessageDisplayTime(message)
          });
        });
        this.router.navigate([`parameters/${this.currentParameterType.toLowerCase()}/templates`]);
      });
  }
}
