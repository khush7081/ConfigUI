import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { Subject } from 'rxjs';
import { MessageService } from '@cnh/design-system/api';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CnhDialog } from '@cnh/design-system';
import { CnhStepsComponent } from '@cnh/design-system/kit/components/steps';
import { takeUntil } from 'rxjs/operators';
import { DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { Parameter } from 'src/app/modules/parameters/services/parameters.models';
import {
  ErrorRecords,
  ImportParamtersFileResponse,
  SuccessRecords
} from 'src/app/modules/parameters/services/import-parameters-file.models';
import { getMessageDisplayTime } from 'src/app/utils/utils';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { ProfilesService } from '../../services/profiles.service';

@Component({
  selector: 'cpm-param-config-import',
  templateUrl: './import-paramconfig.component.html',
  styleUrls: ['./import-paramconfig.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ImportParamConfigComponent implements OnDestroy, OnInit {
  @ViewChild('stepsRef', { static: false })
  public steps!: CnhStepsComponent;
  @ViewChild('profileImportDialogRef', { static: false })
  public profileImportDialogRef!: CnhDialog;
  public displayFileUpload: boolean = true;
  public isLoading: boolean = false;
  public selectedCanParameters: Parameter[] = [];

  public form: UntypedFormGroup = new UntypedFormGroup({
    deviceType: new UntypedFormControl(DEVICE_TYPES.PCM, [Validators.required]),
    configuration: new UntypedFormControl(null, [Validators.required]),
    canFile: new UntypedFormControl(null, []),
    signalFile: new UntypedFormControl(null, []),
    parameters: new UntypedFormControl([], [Validators.required]),
    validationErrors: new UntypedFormControl([], [])
  });
  private unsubscribeAll: Subject<void> = new Subject();
  public configurationIdList: string[] = [];

  constructor(
    private cd: ChangeDetectorRef,
    private messageService: MessageService,
    private parametersService: ParametersService,
    private profilesService: ProfilesService,
    private cnhDialog: CnhDialog,
    @Inject(DIALOG_DATA) public dialogData: { parameterType: string }
  ) {}

  public ngOnInit(): void {
    this.getConfigListForUpload();
    this.form.controls['deviceType'].valueChanges.pipe(takeUntil(this.unsubscribeAll)).subscribe(() => {
      this.getConfigListForUpload();
    });
  }

  private getConfigListForUpload(): void {
    this.isLoading = true;
    this.profilesService
      .getConfigsForUpload(this.form.controls['deviceType'].value)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(data => {
        this.isLoading = false;
        this.form.controls['configuration'].setValue(null);
        this.configurationIdList = data;
        this.cd.detectChanges();
      });
  }

  public onProceed(): void {
    this.form.controls['configuration'].markAsDirty();
    this.form.controls['configuration'].markAsTouched();
    this.form.controls['configuration'].updateValueAndValidity();

    this.cd.detectChanges();
    this.steps.next();
  }

  public onBack(): void {
    this.steps.previous();
  }

  public onImportDataToPreview(dryRun: boolean): void {
    this.cd.detectChanges();

    if (this.form.controls['canFile'].value === null && this.form.controls['signalFile'].value === null) {
      this.messageService.add({
        key: 'import-configuration-msg',
        severity: 'error',
        summary: 'No files selected',
        detail: 'Please select at least one file to import.'
      });
      return;
    }

    this.isLoading = true;
    this.cd.detectChanges();
    let formData: FormData = new FormData();
    this.appendFilesToFormData(formData);

    this.parametersService
      .postParamConfigFile(formData, this.form.value.deviceType, dryRun)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(
        data => {
          const { params, errors } = this.getUploadFileData(data);
          this.form.controls['validationErrors'].setValue(errors);
          this.form.controls['parameters'].setValue(params);
          this.isLoading = false;
          this.cd.detectChanges();
          if (errors.length === 0) {
            this.steps.next();
          }
        },
        () => {
          this.isLoading = false;
          this.cd.detectChanges();
        }
      );
  }

  private appendFilesToFormData(formData: FormData): void {
    ['canFile', 'signalFile'].forEach(fileName => {
      const file = this.form.value[fileName];
      const fileType = fileName === 'canFile' ? 'CAN' : 'SIGNAL';

      if (file) {
        formData.append('parameterFiles', file, file.name);
        formData.append('parameterTypes', fileType);
      }
    });
  }

  public fileUpload(data: any): void {
    //ImportParamtersFileResponse
    // this.displayFileUpload = false;
    this.selectedCanParameters = data.validItems.items.map((item: any) => item.item) as Parameter[];
    this.form.patchValue({
      parameters: this.selectedCanParameters,
      validationErrors: data.validationErrors.errors
    });
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  private closeDialog(): void {
    this.isLoading = false;
    this.cnhDialog.closeAll();
    this.showMessage(
      `Import parameters configuration completed successfully. Please check Import History for details.`
    );
  }

  private showMessage(summary: string): void {
    this.messageService.add({
      key: 'import-configuration-msg',
      severity: 'success',
      life: getMessageDisplayTime(summary),
      summary
    });
  }

  public getUploadFileData(data: ImportParamtersFileResponse[]): { params: SuccessRecords[]; errors: ErrorRecords[] } {
    const itemsArray: SuccessRecords[] = [];
    const errorsArray: ErrorRecords[] = [];

    data.forEach(entry => {
      const items = entry.validItems?.items || [];
      items.forEach(({ item }) => itemsArray.push(item));

      const errors = entry.validationErrors?.errors || [];
      errorsArray.push(...errors);
    });

    return { params: itemsArray, errors: errorsArray };
  }

  public bulkCreateConfiguration(): void {
    this.isLoading = true;
    const uploadData = {
      parameterList: this.form.value.parameters,
      configurationIdList: Array.isArray(this.form.value.configuration)
        ? this.form.value.configuration
        : [this.form.value.configuration]
    };

    this.profilesService
      .bulkCreateConfiguration(uploadData)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(
        () => {
          this.showMessage(
            `Import parameters configuration completed successfully. Please check Import History for details.`
          );
          setTimeout(() => {
            this.isLoading = false;
            this.cnhDialog.closeAll();
          }, 2000);
        },
        () => {
          this.isLoading = false;
        }
      );
  }
}
