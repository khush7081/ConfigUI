import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { CnhDialog, CnhDialogSize, DialogRef } from '@cnh/design-system';
import { Subject } from 'rxjs';
import { GridOptions } from 'ag-grid-community';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';
import { InputOption } from '@interfaces/general.interface';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { take, takeUntil } from 'rxjs/operators';
import { getMessageDisplayTime } from 'src/app/utils/utils';
import { MessageService } from '@cnh/design-system/api';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { CPMValidators } from 'src/app/shared/validators/validators';
import { TextWrapCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';
@Component({
  selector: 'cpm-import-configuration-profile',
  templateUrl: './import-configuration-profile-modal.component.html',
  styleUrls: ['./import-configuration-profile-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ImportConfigurationProfileModalComponent implements OnInit, OnDestroy {
  public isLoading: boolean = false;
  public isFileUploaded: boolean = false;
  private unsubscribeAll: Subject<void> = new Subject();
  @ViewChild('validationErrorsDialogRef', { static: false }) validationErrorsDialogRef!: TemplateRef<CnhDialog>;
  public validationErrors: any[] = [];
  public deviceTypes: InputOption[] = [
    { label: 'CM1X', value: DEVICE_TYPES.CM1X },
    { label: 'PCM - Telematics', value: DEVICE_TYPES.PCM },
    { label: 'PCMF', value: DEVICE_TYPES.PCMF },
    { label: 'PCM - RIOT', value: DEVICE_TYPES.PCMR }
    // ...(!isProductionEnvironment ? [{ label: 'PCM - RIOT', value: DEVICE_TYPES.PCMR }] : [])
  ];
  public form: UntypedFormGroup = new UntypedFormGroup({
    canFile: new UntypedFormControl(null, [Validators.required]),
    dutyFile: new UntypedFormControl(null),
    mhFile: new UntypedFormControl(null),
    deviceType: new UntypedFormControl(DEVICE_TYPES.CM1X, [Validators.required]),

    // used only for PCMR
    name: new UntypedFormControl(null, [
      CPMValidators.startWithWhiteSpace,
      Validators.pattern(/^(?![\n])[\w\s.,()\n-]+$/)
    ]),
    minSoftwareVersion: new UntypedFormControl('', [CPMValidators.minSoftwareVersionPattern]),
    description: new UntypedFormControl(''),
    canDriverSpnFile: new UntypedFormControl(null),
    metricsFile: new UntypedFormControl(null),
    pfDriverFile: new UntypedFormControl(null),
    complexFile: new UntypedFormControl(null)
  });

  public configId: string = '';
  public ALLOWED_CONFIGS: { [key: string]: string[] } = {
    CM1X: ['can', 'duty'],
    PCM: ['can', 'duty', 'mh'],
    PCMF: ['can', 'duty', 'mh'],
    PCM_RIOT: ['can_driver_spn', 'metrics', 'pf_driver', 'complex', 'duty']
  };
  public fileUploadMeta: any = {
    can: { label: 'CAN Profile', required: true },
    duty: { label: 'Duty Profile', required: true },
    mh: { label: 'MH Profile', required: false },
    can_driver_spn: { label: 'CAN Driver SPN', required: false },
    metrics: { label: 'Metrics', required: false },
    pf_driver: { label: 'PF Driver', required: false },
    complex: { label: 'Complex', required: false }
  };

  public openedFrom: 'importCreate' | 'importEdit' = 'importCreate';
  constructor(
    public dialogRef: DialogRef,
    public profileService: ProfilesService,
    private cnhDialog: CnhDialog,
    private messageService: MessageService,
    private cd: ChangeDetectorRef,
    private shareDataService: SharedDataService
  ) {}

  get isPCM_RIOT(): boolean {
    return this.form.value.deviceType === DEVICE_TYPES.PCMR;
  }
  // FOR SHOW THE LABEL IN HEADER
  get DeviceTypeLabel(): string {
    const deviceType = this.form.get('deviceType')?.value;
    return this.deviceTypes.find(d => d.value === deviceType)?.label ?? '';
  }

  ngOnInit(): void {
    const dialogData = (this.dialogRef as any)?.config?.data ?? {};
    this.openedFrom = dialogData?.isEditMode ? 'importEdit' : 'importCreate';
    if (this.openedFrom === 'importEdit') {
      this.form.patchValue({ deviceType: dialogData.config.deviceType, name: dialogData.config.name });
      this.clearFilesOnDeviceChange();
    }

    this.shareDataService
      .getErrorStatusObservable()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(errorStatus => {
        this.isLoading = !errorStatus;
        this.cd.detectChanges();
      });

    this.form.get('deviceType')?.valueChanges.subscribe(() => {
      this.clearFilesOnDeviceChange();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  private resetUnallowedConfigFields(): void {
    const allowedConfigTypes = this.ALLOWED_CONFIGS[this.form.value.deviceType];

    const allowedFormKeys = allowedConfigTypes.map(type => this.getFormControlKey(type));

    if (this.form.value.deviceType === DEVICE_TYPES.PCMR) {
      allowedFormKeys.push('name');
      allowedFormKeys.push('minSoftwareVersion');
      allowedFormKeys.push('description');
    }

    Object.keys(this.form.controls).forEach(key => {
      if (!allowedFormKeys.includes(key) && key !== 'deviceType') {
        this.form.patchValue({ [key]: null });
        this.form.get(key)?.clearValidators();
        this.form.get(key)?.markAsUntouched();
      }
    });
  }

  public proceed(): void {
    if (this.isPCM_RIOT) {
      this.form.get('name')?.addValidators([Validators.required]);
      this.form.get('canFile')?.clearValidators();
    } else {
      this.form.get('canFile')?.setValidators([Validators.required]);
      if (!this.isPCMFOrPCM) {
        this.form.get('dutyFile')?.setValidators([Validators.required]);
      }

      if (this.openedFrom !== 'importEdit') {
        this.form.patchValue({ name: null });
        this.resetUnallowedConfigFields();
      }
      if (this.openedFrom === 'importEdit') {
        this.form.get('name')?.setValidators([Validators.required]);
      }
    }

    [
      'metricsFile',
      'canDriverSpnFile',
      'pfDriverFile',
      'complexFile',
      'canFile',
      'dutyFile',
      'name',
      'minSoftwareVersion',
      'description'
    ].forEach(key => {
      this.form.get(key)?.updateValueAndValidity();
    });

    this.form.markAllAsTouched();

    Object.values(this.form.controls).forEach(control => {
      control.markAsDirty();
    });

    if (this.form.invalid) {
      return;
    }

    let formData: FormData = new FormData();
    this.appendFilesToFormData(formData);

    this.isLoading = true;
    this.profileService
      .postConfigurationProfileFile(formData)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(data => {
        this.configId = data.configurationId;
        this.validationErrors = Object.values(data.configurationImportValidationErrors).flatMap(
          (property: any) => property.items
        );
        this.showValidationErrorsDialog();
        this.isLoading = false;
        this.cd.detectChanges();
      });
  }

  get isPCMFOrPCM(): boolean {
    return this.form.value.deviceType === DEVICE_TYPES.PCM || this.form.value.deviceType === DEVICE_TYPES.PCMF;
  }

  public discard(configId: string): void {
    this.profileService
      .deleteConfiguration(configId)
      .pipe(take(1))
      .subscribe(() => {
        this.showSuccessMessage(`Configuration was successfully deleted`);
        this.cnhDialog.closeAll();
      });
  }

  public close(): void {
    this.cnhDialog.closeAll();
  }

  private showSuccessMessage(summary: string): void {
    setTimeout(() => {
      this.messageService.add({
        key: 'update-profile-msg',
        severity: 'success',
        life: getMessageDisplayTime(summary),
        summary
      });
    });
  }

  public getFormControlKey(configType: string): string {
    const map: { [key: string]: string } = {
      can: 'canFile',
      duty: 'dutyFile',
      mh: 'mhFile',
      can_driver_spn: 'canDriverSpnFile',
      metrics: 'metricsFile',
      pf_driver: 'pfDriverFile',
      complex: 'complexFile'
    };
    return map[configType] || '';
  }

  private appendFilesToFormData(formData: FormData): void {
    const allowedConfigs = this.ALLOWED_CONFIGS[this.form.value.deviceType];

    allowedConfigs.forEach(configType => {
      const controlKey = this.getFormControlKey(configType);
      const file = this.form.value[controlKey];
      if (file) {
        formData.append('configFiles', file, file.name);
        formData.append('configTypes', configType);
      }
    });
    formData.append('deviceType', this.form.value.deviceType);
    if (this.isPCM_RIOT || this.openedFrom === 'importEdit') {
      formData.append('configName', this.form.value.name);
      formData.append('minSoftwareVersion', this.form.value.minSoftwareVersion);
      formData.append('description', this.form.value.description);
    }
  }
  private clearFilesOnDeviceChange(): void {
    Object.keys(this.form.controls).forEach(key => {
      if (key.endsWith('File')) {
        this.form.patchValue({ [key]: null });
        this.form.get(key)?.clearValidators();
        this.form.get(key)?.updateValueAndValidity();
        this.form.get(key)?.markAsUntouched();
      }
    });

    this.fileUploadMeta['duty'].required = this.form.value.deviceType === DEVICE_TYPES.CM1X;
    this.isFileUploaded = false;
  }

  public onFileUpload(controlName: string, files: File[]): void {
    if (files?.length) {
      this.form.patchValue({ [controlName]: files[0] });
      if (controlName === 'canFile') {
        this.isFileUploaded = true;
      }
    }
  }

  public onDeleteFile(fileType: string): void {
    const key = this.getFormControlKey(fileType);
    this.form.patchValue({ [key]: null });
    if (this.form.controls[key]) {
      this.form.controls[key].markAsUntouched();
    }
  }

  public showValidationErrorsDialog(): void {
    this.cnhDialog.open(this.validationErrorsDialogRef, {
      width: CnhDialogSize.M
    });
  }

  get emportInstructionMessage(): string {
    return `Upload file(s) below to ${this.openedFrom === 'importEdit' ? 'edit' : 'create new'} configuration`;
  }

  public gridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'Artifact Type',
        field: 'artifactType',
        width: 50,
        suppressMenu: true
      },
      {
        headerName: 'Description',
        field: 'message',
        suppressMenu: true,
        tooltipField: 'artifacttype',
        cellRenderer: TextWrapCellRendererComponent
      }
    ],
    rowModelType: 'clientSide',
    pagination: false
  };
}
