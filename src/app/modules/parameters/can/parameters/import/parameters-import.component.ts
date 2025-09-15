import { ChangeDetectionStrategy, Component, Inject, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ImportParamtersFileResponse } from '../../../services/import-parameters-file.models';
import { ParametersService } from '../../../services/parameters.service';
import { CnhDialog } from '@cnh/design-system';
import { CnhStepsComponent } from '@cnh/design-system/kit/components/steps';
import { SharedDataService } from '../../../../../shared/services/shared-data/shared-data.service';
import { IMPORT_PARAMETERS_COMPLETED_KEY } from '@constants/parameters.constants';
import { Templates } from '../../../services/parameters-template.models';
import { mergeMap, takeUntil } from 'rxjs/operators';
import { SelectionChangedEvent } from 'ag-grid-community';
import { Parameter } from '../../../services/parameters.models';
import { DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { getMessageDisplayTime } from '../../../../../utils/utils';

@Component({
  selector: 'cpm-parameters-import',
  templateUrl: './parameters-import.component.html',
  styleUrls: ['./parameters-import.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ParametersImportComponent implements OnDestroy {
  @ViewChild('stepsRef', { static: false })
  public steps!: CnhStepsComponent;
  @ViewChild('parametersImportDialogRef ', { static: false })
  public parametersImportDialogRef!: CnhDialog;
  public displayFileUpload: boolean = true;
  public isLoading: boolean = false;
  public selectedCanParameters: Parameter[] = [];
  public form: UntypedFormGroup = new UntypedFormGroup({
    fileList: new UntypedFormControl([], [Validators.required]),
    templateName: new UntypedFormControl(null),
    templateDescription: new UntypedFormControl(null),
    template: new UntypedFormControl(null),
    parameters: new UntypedFormControl([], [Validators.required]),
    validationErrors: new UntypedFormControl([]),
    importType: new UntypedFormControl('new')
  });
  private unsubscribeAll: Subject<void> = new Subject();

  constructor(
    private messageService: MessageService,
    private parametersService: ParametersService,
    private cnhDialog: CnhDialog,
    private shareDataService: SharedDataService,
    @Inject(DIALOG_DATA) public dialogData: { parameterType: string }
  ) {}

  public onProceedWithImport(): void {
    if (this.form.value.parameters.length === 0) {
      return;
    }

    this.displayFileUpload = false;

    this.createParameters();
  }

  public onBack(): void {
    this.steps.previous();
  }

  public async onImportData(): Promise<void> {
    if (this.form.value.template?.name) {
      this.form.patchValue({ templateName: this.form.value.template.name });
    }
    Object.values(this.form.controls).forEach(control => {
      control.markAsDirty();
    });

    if (this.form.invalid || this.selectedCanParameters.length == 0) {
      return;
    }

    if (this.form.value.importType === 'new') {
      this.createNewTemplate();
    } else {
      this.updateTemplate();
    }
  }

  public fileUpload(data: ImportParamtersFileResponse): void {
    this.displayFileUpload = false;
    this.selectedCanParameters = data.validItems.items.map(item => item.item) as Parameter[];
    this.form.patchValue({
      parameters: this.selectedCanParameters,
      validationErrors: data.validationErrors.errors
    });
  }

  public removeFile(): void {
    this.displayFileUpload = true;
    this.form.controls['fileList'].setValue([]);
    this.form.controls['parameters'].setValue([]);
  }

  public canParamSelectionChange(event: SelectionChangedEvent): void {
    this.selectedCanParameters = event.api.getSelectedRows();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  private createParameters(): void {
    this.parametersService
      .postCanParameterFile(this.form.value.fileList, this.dialogData.parameterType, false)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(response => {
        this.selectedCanParameters = response.validItems.items.map(item => item.item) as Parameter[];
        this.form.patchValue({ parameters: this.selectedCanParameters });
        this.steps.next();
        this.isLoading = true;
        this.shareDataService.setData(IMPORT_PARAMETERS_COMPLETED_KEY);
        this.showMessage('File has been imported successfully!');
      });
  }

  private createNewTemplate(): void {
    let parametersIds: number[] = this.selectedCanParameters
      .map(param => param.id)
      .filter((id): id is number => id !== null && id !== undefined);
    const templateDetail: Templates = {
      name: this.form.value.templateName,
      description: this.form.value.templateDescription,
      type: this.dialogData.parameterType
    };

    this.parametersService
      .postCanTemplate(templateDetail)
      .pipe(
        mergeMap(data => this.parametersService.updateCanTemplateParameters(data.id, { params: parametersIds })),
        takeUntil(this.unsubscribeAll)
      )
      .subscribe(() => {
        this.closeDialog();
        this.showMessage(`New Template ${this.form.value.templateName} has been created!`);
      });
  }

  private updateTemplate(): void {
    let existingParametersIds: number[] = [];
    const selectedParametersIds: number[] = this.selectedCanParameters
      .map(param => param.id)
      .filter((id): id is number => id !== null && id !== undefined);

    this.parametersService
      .getTemplateParameterByTemplateId(this.form.value.template.id)
      .pipe(
        mergeMap(existingParameters => {
          existingParametersIds = existingParameters.map(param => param.id!);
          return this.parametersService.updateCanTemplateParameters(this.form.value.template.id, {
            params: [...existingParametersIds, ...selectedParametersIds]
          });
        }),
        takeUntil(this.unsubscribeAll)
      )
      .subscribe(() => {
        this.closeDialog();
        this.showMessage(`Template ${this.form.value.template.name} has been updated!`);
      });
  }

  private closeDialog(): void {
    // this.shareDataService.setData(IMPORT_PARAMETERS_COMPLETED_KEY);
    this.cnhDialog.closeAll();
    this.showMessage(
      `${this.selectedCanParameters.length} New CAN ${
        this.selectedCanParameters.length === 1 ? 'Parameter has' : 'Parameters have'
      } been created!`
    );
  }

  private showMessage(summary: string): void {
    this.messageService.add({
      key: 'can-list-parameters-msg',
      severity: 'success',
      life: getMessageDisplayTime(summary),
      summary
    });
  }
}
