import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ProfilesService } from '../../services/profiles.service';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CREATE_CONFIGURATION } from '@constants/breadcrumbs.constants';
import { from, iif, Observable, of, Subject } from 'rxjs';
import { concatMap, mergeMap, switchMap, take, takeUntil, tap, toArray } from 'rxjs/operators';
import { CnhStepsComponent } from '@cnh/design-system/kit/components/steps';
import { getMessageDisplayTime, isEqual, toKebabCase } from '../../../../utils/utils';
import {
  BUTTON_NAVIGATION_ORIGIN,
  DEVICE_TYPES,
  GPS_GRID_DATA,
  PCM_DEVICE_PROFILES,
  SHARED_DATA_EVENTS
} from '@constants/profiles.constants';
import { SetupProfileComponent } from '../components/setup-profile/setup-profile.component';
import {
  ActivateArtifactsBody,
  Artifacts,
  ArtifactsBody,
  AssignmentResponse,
  BlankArtifact,
  BlankArtifactRequest,
  Configuration,
  ConfigurationBody,
  ProfileSelection
} from '../../services/profiles.model';
import {
  getDutyRequestData,
  getLinesParameters,
  getEdgexTelemetryBody,
  getProfileParameter,
  isMhProfileAllowed,
  getMetricsBody,
  getRIOTTelemetryBody,
  getArtifactId
} from '../../profiles-utils/profiles-utils';
import { RouterLeaveConfirmDialogComponent } from '../../../../shared/ui/dialogs/router-leave-confirm-dialog/router-leave-confirm-dialog.component';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { Parameter } from '../../../parameters/services/parameters.models';
import {
  PROFILES_TYPES,
  ASSIGNMENT_ACTION_MODE,
  PRODUCT_ITEM_TYPES,
  PARAMETERS_TYPES,
  DomainType,
  DATA_SOURCE
} from '@constants/general.constants';
import { CpmProfileTypeChange } from '../../../../shared/ui/profile-type/profile-type.component';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { InputOption, ProductType, RiotMetric } from '@interfaces/general.interface';
import { CPMValidators } from '../../../../shared/validators/validators';
import { FeatureToggleService } from 'src/app/shared/services/feature-toggle/feature-toggle.service';
import { FEATURE_TYPE } from '@constants/feature-toggle';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { ProductItemErrorDialogComponent } from 'src/app/shared/ui/dialogs/product-item-error-dialog/product-item-error-dialog.component';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';

@Component({
  selector: 'cpm-create-profile',
  templateUrl: './create-profile-page.component.html',
  styleUrls: ['./create-profile-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateProfilePage implements OnInit, OnDestroy {
  public queryParams = '';
  private initForm = { assignmentEntities: [], profiles: [] };
  private prevCanParametersForm!: { [key: string]: string | [] };
  private prevSignalParametersForm!: { [key: string]: string | [] };
  private prevComplexParametersForm!: { [key: string]: string | [] };
  private prevGPSParametersForm!: { [key: string]: string | [] };
  private prevLinesParametersForm!: { [key: string]: string | [] };
  private prevDutyParametersForm!: { [key: string]: string | [] };
  private prevLongIdleThresholdSec!: number;
  public initialMetrics: any[] = [];
  constructor(
    private profilesService: ProfilesService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService,
    private cd: ChangeDetectorRef,
    private cnhDialog: CnhDialog,
    private featureToggle: FeatureToggleService,
    private shareDataService: SharedDataService,
    private dialog: CnhDialog,
    public parametersService: ParametersService
  ) {}
  public isConflictCheckRequired: boolean = false;
  public action: string = ASSIGNMENT_ACTION_MODE.create;

  @ViewChild('configurationStepper') configurationStepper!: CnhStepsComponent;
  @ViewChild('profilesSetup') profilesSetup!: SetupProfileComponent;
  public generalInfoForm: UntypedFormGroup = new UntypedFormGroup({
    id: new UntypedFormControl(''),
    name: new UntypedFormControl('', [
      Validators.required,
      CPMValidators.startWithWhiteSpace,
      Validators.pattern(/^(?![\n])[\w\s.,()\n-]+$/)
    ]),
    description: new UntypedFormControl('', [
      Validators.maxLength(300),
      CPMValidators.startWithWhiteSpace,
      Validators.pattern(/^(?![\n])[\w\s.,()\n-]+$/)
    ]),
    faultCatalog: new UntypedFormControl(''),
    deviceType: new UntypedFormControl('', [Validators.required]),
    minSoftwareVersion: new UntypedFormControl(null, [CPMValidators.minSoftwareVersionPattern]),
    isUniversal: new UntypedFormControl(false),
    revision: new UntypedFormControl(),
    domain: new UntypedFormControl('')
  });
  public form: UntypedFormGroup = new UntypedFormGroup({
    assignmentEntities: new UntypedFormControl([]),
    profiles: new UntypedFormControl(PCM_DEVICE_PROFILES),
    canParameters: new UntypedFormControl([], [Validators.required]),
    signalParameters: new UntypedFormControl([]),
    complexParameters: new UntypedFormControl([]),
    gps: new UntypedFormControl(GPS_GRID_DATA),
    lines: new UntypedFormControl([]),
    duties: new UntypedFormControl({}),
    dutyTree: new UntypedFormControl(null, [CPMValidators.completedTree, Validators.required]),
    longIdleThresholdSec: new UntypedFormControl(null, [Validators.required]),
    artifacts: new UntypedFormControl([])
  });

  public deviceTypes: InputOption[] = [
    { label: 'CM1X', value: DEVICE_TYPES.CM1X },
    { label: 'PCM - EdgeX', value: DEVICE_TYPES.PCMX },
    { label: 'PCM - RIOT', value: DEVICE_TYPES.PCMR },
    { label: 'PCM - Telematics', value: DEVICE_TYPES.PCM },
    { label: 'PCMF', value: DEVICE_TYPES.PCMF }
  ];
  public faultCatalogs: string[] = [];
  public isProfilesSetup: boolean = false;
  public saving: boolean = false;
  public initialForm!: { [key: string]: string | [] };
  public initialGeneralInfoForm!: { [key: string]: string | [] };
  public profilesSetupBreadcrumb: MenuItem = {
    label: 'Create Configuration',
    command: () => {
      this.isProfilesSetup = false;
      this.navigateToStep('select-profiles');
    }
  };
  private unsubscribeAll: Subject<void> = new Subject();

  get isPCMDevice(): boolean {
    return (
      this.generalInfoFormValue.deviceType === DEVICE_TYPES.PCM ||
      this.generalInfoFormValue.deviceType === DEVICE_TYPES.PCMF
    );
  }

  get isRiotDevice(): boolean {
    return this.generalInfoFormValue.deviceType === DEVICE_TYPES.PCMR;
  }

  get selectedProfileIndex() {
    return this.profilesSetup?.profilesStepper?.selectedIndex;
  }

  get isPCMXOrPCMRDevice(): boolean {
    return (
      this.generalInfoFormValue.deviceType === DEVICE_TYPES.PCMX ||
      this.generalInfoFormValue.deviceType === DEVICE_TYPES.PCMR
    );
  }

  get formValue() {
    return this.form.getRawValue();
  }

  get generalInfoFormValue() {
    return this.generalInfoForm.getRawValue();
  }

  get selectedProfiles(): ProfileSelection[] {
    return this.form.value.profiles.filter((profile: ProfileSelection) => profile.selected);
  }

  get isSelectedDuty(): boolean {
    return this.selectedProfiles.some((profile: ProfileSelection) => profile.type === PROFILES_TYPES.duty);
  }

  get breadcrumbs(): MenuItem[] {
    if (this.isProfilesSetup) {
      return [...CREATE_CONFIGURATION, this.profilesSetupBreadcrumb];
    }

    return CREATE_CONFIGURATION;
  }

  get isProceedBtnVisible(): boolean {
    return Boolean(
      (Boolean(!this.isProfilesSetup && this.configurationStepper) && this.configurationStepper.selectedIndex !== 2) ||
        (this.isProfilesSetup &&
          this.selectedProfiles.length > 1 &&
          this.selectedProfileIndex !== this.profilesSetup?.profilesStepper?.steps.length - 1)
    );
  }

  get isSaveButtonsVisible(): boolean {
    return Boolean(
      this.isProfilesSetup &&
        (this.selectedProfiles.length === 1 ||
          (this.profilesSetup &&
            this.profilesSetup.profilesStepper.selectedIndex === this.profilesSetup.profilesStepper.steps.length - 1))
    );
  }

  ngOnInit(): void {
    this.navigateToStep('general-information');

    this.initialGeneralInfoForm = { ...this.generalInfoFormValue };
    if (!this.isPCMXOrPCMRDevice) this.getFaultsFilterValues();
    this.observeDeviceType();

    this.shareDataService
      .getErrorStatusObservable()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(errorStatus => {
        this.saving = !errorStatus;
        this.cd.detectChanges();
      });

    this.setPreviousForm();
  }

  public canDeactivate(): Observable<boolean> | Promise<boolean> | boolean {
    if (isEqual(this.initialForm, this.formValue) && isEqual(this.initialGeneralInfoForm, this.generalInfoFormValue)) {
      return true;
    }

    return new Promise(resolve => {
      const dialogRef = this.cnhDialog.open(RouterLeaveConfirmDialogComponent, {
        width: CnhDialogSize.S,
        data: {
          header: 'Cancel to Configurations',
          message:
            '<b>You are about to return to the list of configurations.</b><br/><br/>If you continue, all previous selections will be erased.'
        }
      });

      dialogRef.closed.subscribe(data => {
        resolve(Boolean(data));
      });
    });
  }

  public onChangeProfileSelection({ value, checked }: CpmProfileTypeChange): void {
    if (this.isPCMXOrPCMRDevice && (value as string).toUpperCase() === PROFILES_TYPES.can) {
      const profiles: ProfileSelection = this.form.value.profiles.map(
        ({ value: profileValue, selected, inactive, ...profile }: ProfileSelection) => {
          const isDuty = profileValue.toUpperCase() === PROFILES_TYPES.duty;

          return {
            ...profile,
            value: profileValue,
            selected: selected && isDuty ? checked : selected,
            inactive: isDuty ? !checked : inactive
          };
        }
      );

      this.form.patchValue({ profiles });
    }
  }

  public onCancel(): void {
    this.router.navigate(['/configurations']);
  }

  public back(): void {
    if (this.isProfilesSetup && (this.selectedProfiles.length === 1 || this.selectedProfileIndex === 0)) {
      this.isProfilesSetup = false;
      return;
    }
    if (this.isProfilesSetup) {
      this.profilesSetup.profilesStepper.previous();
    } else {
      this.configurationStepper.previous();
    }
  }

  public onChangeStep({ selectedStep, previouslySelectedIndex, selectedIndex }: StepperSelectionEvent): void {
    this.queryParams = toKebabCase(selectedStep.label);
    if (previouslySelectedIndex < selectedIndex) this.proceed(false);
  }

  public validateForm(): void {
    Object.entries(this.form.controls).forEach(([controlName, control]) => {
      if (controlName !== 'longIdleThresholdSec') {
        control.markAsTouched();
        control.markAsDirty();
      }
    });
  }

  public validateGeneralInfoForm(): void {
    Object.values(this.generalInfoForm.controls).forEach(control => {
      control.markAsTouched();
      control.markAsDirty();
    });
  }

  public proceed(manualNext: boolean = true) {
    if (this.configurationStepper.selectedIndex === 0) {
      this.processGeneralInformationDetail(manualNext);
      return;
    }

    if (this.configurationStepper.selectedIndex === 1) {
      this.processProductItems(manualNext);
      return;
    }

    if (this.configurationStepper.selectedIndex === 2) {
      this.processSelectProfile();
    }
  }

  public create(saveAs: string, origin?: string): void {
    if (origin === BUTTON_NAVIGATION_ORIGIN.back) {
      this.shareDataService.setData(SHARED_DATA_EVENTS.RELOAD_CAN);
    }

    this.saving = true;

    if (!this.validateFormOnSave(saveAs)) {
      this.saving = false;
      return;
    }

    if (!this.isValidStepperChanged(origin)) {
      this.saving = false;
      return;
    }

    const artifactsBody: ArtifactsBody = {
      content: {
        schema_version: '1.0',
        profileName: this.generalInfoFormValue.name,
        tag: this.generalInfoFormValue.deviceType,
        faultCatalog: this.generalInfoFormValue.faultCatalog || null,
        description: this.generalInfoFormValue.description || null,
        isUniversal: this.generalInfoFormValue.isUniversal,
        revision: String(this.generalInfoFormValue.revision.version),
        models: this.formValue.assignmentEntities.map((x: ProductType) => x.name),
        minSoftwareVersion: this.generalInfoFormValue.minSoftwareVersion || null
      }
    };

    let activateRevisionBody: ActivateArtifactsBody = {
      configurationId: this.generalInfoFormValue.id,
      version: String(this.generalInfoFormValue.revision.version),
      artifactTypes: []
    };
    this.updateAndCallArtifactsService(artifactsBody, activateRevisionBody)
      .pipe(
        switchMap(artifacts =>
          iif(() => saveAs === 'Active', this.activateProfiles(activateRevisionBody), of(artifacts))
        ),
        takeUntil(this.unsubscribeAll)
      )
      .subscribe(
        () => {
          this.setPreviousForm();

          if (saveAs === 'Draft' && origin === 'create') {
            this.showSuccessMessage(`New Configuration ${this.generalInfoFormValue.name} has been created!`);
          } else if (saveAs === 'Active') {
            this.showSuccessMessage(
              `Profiles for ${this.generalInfoFormValue.name} Configuration have been activated and pending assignment!`
            );
          }
          if (origin === BUTTON_NAVIGATION_ORIGIN.back) {
            this.profilesSetup.profilesStepper.previous();
          } else if (origin === BUTTON_NAVIGATION_ORIGIN.proceed) {
            this.profilesSetup.profilesStepper.next();
          } else {
            this.resetForm();
            this.router.navigate(['/configurations']);
          }
          this.saving = false;
          this.cd.detectChanges();
        },
        () => {
          if (origin === BUTTON_NAVIGATION_ORIGIN.back) {
            this.profilesSetup.profilesStepper.next();
          } else if (origin === BUTTON_NAVIGATION_ORIGIN.proceed) {
            this.profilesSetup.profilesStepper.previous();
          }
          this.saving = false;
          this.cd.detectChanges();
        }
      );
  }
  private validateFormOnSave(saveAs: string): boolean {
    if (saveAs === 'Active') {
      if (this.isPCMXOrPCMRDevice) {
        const metricData = getMetricsBody(this.form.value, this.generalInfoFormValue.deviceType);
        if (metricData.length === 0) {
          this.showErrorMessage('Add atleast one metric to activate the configuration.');
          return false;
        }
      }

      // if (this.selectedProfileIndex === 0 || this.selectedProfileIndex === undefined) {
      if (this.form.controls.canParameters.invalid) {
        this.showErrorMessage(`CAN Parameters are missed for ${this.isPCMXOrPCMRDevice ? 'Telemetry' : 'CAN'} Profile`);
        return false;
      }
      if (this.selectedProfileIndex === 1) {
        // Neccesary steps on index 1
        if (!this.isPCMXOrPCMRDevice) {
          // Neccesary validation for Non PCMX devices on index 1
          this.validateFormControl(this.form.controls.longIdleThresholdSec);
          const hasIdle =
            this.form.controls.duties.value?.IDLE && Object.keys(this.form.controls.duties.value?.IDLE).length > 0;
          if (
            (this.isSelectedDuty && this.form.controls.longIdleThresholdSec.invalid) ||
            (!(this.generalInfoFormValue.deviceType === DEVICE_TYPES.CM1X) && !hasIdle)
          ) {
            this.showErrorMessage(
              this.form.controls.longIdleThresholdSec.invalid
                ? 'Value for Threshold for Long IDLE Time is missing. Please fill out this field in order to create Duty profile.'
                : 'Duty condition is missing. Please add the duty condition in IDLE to create Duty profile.'
            );
            return false;
          }
        } else {
          // Neccesary validation for PCMX devices on index 1
          if (!(this.form.value.dutyTree && this.form.controls.dutyTree.valid)) {
            this.showErrorMessage(
              'All Conditions must contain True and False options.',
              'Please add True and False options to all added Conditions to proceed.'
            );
            return false;
          }
        }
      }
    }
    return true;
  }

  private navigateToStep(step?: string): void {
    this.router.navigate([], {
      queryParams: { step },
      relativeTo: this.route
    });
  }

  private isValidStepperChanged(origin?: string): boolean {
    if (this.selectedProfileIndex === 1 && origin === BUTTON_NAVIGATION_ORIGIN.back) {
      const config = this.prevDutyParametersForm.configs as any;
      const isDutyEqual = !this.isPCMXOrPCMRDevice
        ? isEqual(this.prevDutyParametersForm, this.formValue.duties) &&
          this.prevLongIdleThresholdSec === this.formValue.longIdleThresholdSec
        : isEqual(config?.duty?.Model, this.formValue.duties?.configs?.duty?.Model) &&
          isEqual(config?.duty?.Conditions, this.formValue.duties?.configs?.duty?.Conditions);

      if (isDutyEqual) {
        this.profilesSetup.profilesStepper.previous();
        return false;
      }
    } else if (
      origin === BUTTON_NAVIGATION_ORIGIN.proceed &&
      isEqual(this.prevCanParametersForm, this.formValue.canParameters) &&
      isEqual(this.prevSignalParametersForm, this.formValue.signalParameters) &&
      isEqual(this.prevComplexParametersForm, this.formValue.complexParameters) &&
      isEqual(this.prevGPSParametersForm, this.formValue.gps) &&
      (isEqual(this.prevLinesParametersForm, this.formValue.lines) || this.isPCMXOrPCMRDevice)
    ) {
      this.profilesSetup.profilesStepper.next();
      return false;
    }
    return true;
  }

  private validateFormControl(control: AbstractControl): void {
    control.markAsDirty();
    control.markAsTouched();
    control.updateValueAndValidity();
  }

  private updateArtifacts(
    configurationId: string,
    version: number,
    body: ArtifactsBody,
    selectedProfileIndex: number
  ): Observable<Artifacts> {
    if (selectedProfileIndex === 0 || selectedProfileIndex === undefined) {
      const canArtifactBody = {
        ...body,
        content: {
          ...body.content,
          canParameters: {
            lines: getLinesParameters([...this.form.value.canParameters]).map(line => ({
              ...line,
              parameters: line.parameters.map(({ condition, value, histValues, ...param }) => param)
            })),
            signalParameters: [...this.form.value.signalParameters].map(param => getProfileParameter(param)),
            complexParameters: [...this.form.value.complexParameters].map(param => getProfileParameter(param))
          },
          canLines: this.formValue.lines
        }
      };

      const selectedMhParameters = [...this.form.value.canParameters]
        .filter((parameter: Parameter) => parameter.mhVisible)
        .map(({ histValues, ...rest }) => ({
          ...rest,
          hist_values: histValues // Rename histValues
        }));

      const mhArtifactBody = {
        ...body,
        content: {
          ...body.content,
          canParameters: {
            lines: getLinesParameters([...selectedMhParameters]),
            signalParameters: [],
            complexParameters: []
          }
        }
      };

      return this.profilesService
        .updateArtifacts(configurationId, version, PROFILES_TYPES.can, canArtifactBody)
        .pipe(
          mergeMap((response: Artifacts) =>
            iif(
              () => isMhProfileAllowed(this.generalInfoFormValue.deviceType),
              this.profilesService.updateArtifacts(configurationId, version, PROFILES_TYPES.mh, mhArtifactBody),
              of(response)
            )
          )
        );
    } else {
      const dutyArtifactBody = {
        ...body,
        content: {
          ...body.content,
          defaultStatus: 'ENGINE_ON_AG',
          longIdleThresholdSec: this.form.value.longIdleThresholdSec,
          duties: getDutyRequestData(this.form.value.duties)
        }
      };
      return this.profilesService.updateArtifacts(configurationId, version, PROFILES_TYPES.duty, dutyArtifactBody);
    }
  }

  private updateArtifactsForPcmxDevice(
    configurationId: string,
    version: number,
    selectedProfileIndex: number
  ): Observable<Artifacts[]> {
    const requests: Observable<Artifacts>[] = [];
    const artifacts = this.formValue?.artifacts.reduce((acc: any, artifact: any) => {
      acc[artifact.type.toLowerCase()] = artifact;
      return acc;
    }, {});

    const telemetryBody = this.isRiotDevice
      ? (getRIOTTelemetryBody(this.form.value, artifacts, this.generalInfoFormValue.deviceType) as any)
      : getEdgexTelemetryBody(this.form.value, this.generalInfoFormValue.deviceType);
    let profileBodies: { [key: string]: any } = {
      ...telemetryBody
    };

    this.selectedProfiles.forEach(profile => {
      if (
        (selectedProfileIndex === 0 || selectedProfileIndex === undefined) &&
        (profile.type === PROFILES_TYPES.telemetry || profile.type === PROFILES_TYPES.metrics)
      ) {
        this.initialMetrics = this.isRiotDevice ? telemetryBody.METRICS.body.configurationBody.metrics : null;
        requests.push(
          ...profile
            .profileTypes!.filter(
              type => profileBodies[type].totalRecords || this.featureToggle.toggleOff(FEATURE_TYPE.PROFILETYPES, type)
            )
            .map(type =>
              this.profilesService.updateArtifacts(configurationId, version, type, {
                type,
                content: {
                  configs: profileBodies[type].body,
                  properties: artifacts[type.toLowerCase()].content.properties
                }
              })
            )
        );
      } else if (selectedProfileIndex === 1 && profile.type === PROFILES_TYPES.duty) {
        requests.push(
          ...profile.profileTypes!.map(type =>
            this.profilesService.updateArtifacts(configurationId, version, type, {
              type,
              content: {
                configs: profileBodies[type].body,
                properties: this.isRiotDevice
                  ? artifacts[type.toLowerCase()].content.properties
                  : {
                      [Object.keys(profileBodies[type].body)[0]]: {
                        enabled: 'true'
                      }
                    }
              }
            })
          )
        );
      }
    });

    return from(requests).pipe(
      concatMap(request => request),
      toArray()
    );
  }

  private activateProfiles(body: ActivateArtifactsBody): Observable<AssignmentResponse> {
    let artifactTypes: string[] = [];

    if (this.isPCMXOrPCMRDevice) {
      this.selectedProfiles.forEach(profile => {
        if (profile.type === PROFILES_TYPES.telemetry || profile.type === PROFILES_TYPES.metrics) {
          artifactTypes.push(
            ...profile.profileTypesForActivationCall!.filter(type =>
              this.featureToggle.toggleOff(FEATURE_TYPE.PROFILETYPES, type)
            )
          );

          if (this.generalInfoFormValue.deviceType === DEVICE_TYPES.PCMX) {
            artifactTypes.push(PROFILES_TYPES.gateway);
          }
        } else {
          artifactTypes.push(profile.type);
        }
      });
    } else {
      artifactTypes = this.selectedProfiles.map((profile: ProfileSelection) => profile.type);
    }

    if (this.isPCMDevice) {
      artifactTypes = [...artifactTypes, PROFILES_TYPES.mh];
      artifactTypes.push('GATEWAY_LOSSLESS', 'GATEWAY_CLOCK');
    }

    return this.profilesService.activateArtifacts({
      ...body,
      artifactTypes
    });
  }

  private getFaultsFilterValues(): void {
    this.profilesService
      .getFaultCatalogs()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(data => {
        this.faultCatalogs = data;
        this.cd.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  private resetForm(): void {
    this.form.reset(this.initialForm);
    this.generalInfoForm.reset(this.initialGeneralInfoForm);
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

  private showErrorMessage(summary: string, detail?: string): void {
    this.saving = false;
    this.messageService.add({
      key: 'create-configuration-msg',
      severity: 'error',
      life: getMessageDisplayTime(summary),
      summary,
      detail
    });
  }

  private observeDeviceType(): void {
    this.generalInfoForm.controls.deviceType.valueChanges.pipe(takeUntil(this.unsubscribeAll)).subscribe(() => {
      this.form.get('assignmentEntities')!.setValue([]);
      this.form.get('assignmentEntities')!.updateValueAndValidity();
      this.initialForm = { ...this.formValue };
    });
  }

  public validateProductItem(
    assignmentEntities: ProductType[],
    removalAssignmentEntities: ProductType[],
    addedAssignmentEntities: ProductType[],
    manualNext: boolean = true
  ): void {
    const selectedProductType = this.form.get('assignmentEntities')?.value[0]?.type || PRODUCT_ITEM_TYPES.techType;
    const configurationBody: ConfigurationBody = {
      ...(removalAssignmentEntities.length > 0 ? { removalAssignmentEntities } : {}),
      ...(assignmentEntities.length > 0 ? { assignmentEntities } : {}),
      ...(addedAssignmentEntities.length > 0 ? { addedAssignmentEntities } : {}),
      ...(removalAssignmentEntities.length > 0 || assignmentEntities.length > 0 || addedAssignmentEntities.length > 0
        ? { deviceType: this.generalInfoForm.getRawValue().deviceType }
        : {})
    };

    if (this.isConflictCheckRequired && this.isPCMXOrPCMRDevice) {
      const selectedProductItems: string[] = this.formValue.assignmentEntities.map((item: ProductType) => item.name);
      this.saving = true;
      const conflictType =
        selectedProductType === PRODUCT_ITEM_TYPES.techType ? PRODUCT_ITEM_TYPES.vin : PRODUCT_ITEM_TYPES.techType;
      this.profilesService
        .getSearchedProductItemsConflicts(
          selectedProductItems,
          selectedProductType,
          this.generalInfoForm.getRawValue().deviceType,
          conflictType
        )
        .pipe(takeUntil(this.unsubscribeAll))
        .subscribe((data: any) => {
          this.saving = false;
          this.cd.detectChanges();
          if (data.items.length > 0) {
            const confirmRef = this.dialog.open(ProductItemErrorDialogComponent, {
              width: CnhDialogSize.M,
              data: {
                productType: selectedProductType,
                data: { conflictErrorList: data.items }
              }
            });
            confirmRef.closed.subscribe(response => {
              this.configurationStepper.selectedIndex = 1;
              if (response) {
                this.isConflictCheckRequired = false;
                this.updateAssignmentEntities(configurationBody, manualNext);
              }
            });
          } else {
            this.isConflictCheckRequired = false;
            this.updateAssignmentEntities(configurationBody, manualNext);
          }
        });
    } else {
      this.updateAssignmentEntities(configurationBody, manualNext);
    }
  }

  public conflictPopupAccepted($event: boolean): void {
    this.isConflictCheckRequired = $event;
  }

  private processGeneralInformationDetail(manualNext: boolean = true): void {
    this.validateGeneralInfoForm();

    if (!this.generalInfoForm.valid) {
      return;
    }

    const currentValues = this.generalInfoFormValue;
    const initialValues = this.initialGeneralInfoForm;

    this.generalInfoForm.patchValue({ domain: DomainType.ag });
    const configurationBody: ConfigurationBody = {
      ...(currentValues.name !== initialValues.name ? { name: currentValues.name } : {}),
      ...(currentValues.deviceType !== initialValues.deviceType ? { deviceType: currentValues.deviceType } : {}),
      ...(currentValues.minSoftwareVersion !== initialValues.minSoftwareVersion
        ? { minSoftwareVersion: currentValues.minSoftwareVersion }
        : {}),
      ...(this.isPCMXOrPCMRDevice || currentValues.faultCatalog === initialValues.faultCatalog
        ? {}
        : { faultCatalog: currentValues.faultCatalog || '' }),
      ...(currentValues.description !== initialValues.description
        ? { description: currentValues.description || '' }
        : {}),
      ...(!this.isPCMXOrPCMRDevice && currentValues.isUniversal !== initialValues.isUniversal
        ? { isDefault: currentValues.isUniversal }
        : {}),
      domain: DomainType.ag
    };

    if (this.generalInfoForm.value.id === '') {
      this.saveGeneralInfo(configurationBody, manualNext);
    } else if (!isEqual(initialValues, currentValues)) {
      this.updateGeneralInfo(configurationBody, manualNext);
    } else {
      if (manualNext) {
        if (this.generalInfoForm.value.isUniversal) {
          this.configurationStepper.selectedIndex = 2;
        } else {
          this.configurationStepper.next();
        }
      }
    }
  }

  private saveGeneralInfo(configurationBody: ConfigurationBody, manualNext: boolean = true): void {
    this.saving = true;
    this.profilesService.createConfiguration(configurationBody).subscribe(
      (data: Configuration) => {
        this.generalInfoForm.patchValue({ id: data.id, revision: data.revisions![0] });
        this.initialGeneralInfoForm = this.generalInfoFormValue;
        if (manualNext) {
          if (this.generalInfoForm.value.isUniversal) {
            this.configurationStepper.selectedIndex = 2;
          } else {
            this.configurationStepper.next();
          }
        }
        this.navigateToStep(this.queryParams);
        this.saving = false;
        this.generalInfoForm.get('deviceType')?.disable();
        this.generalInfoForm.get('isUniversal')?.disable();
        this.cd.detectChanges();
      },
      () => {
        this.configurationStepper.selectedIndex = 0;
        this.saving = false;
      }
    );
  }

  private updateGeneralInfo(configurationBody: ConfigurationBody, manualNext: boolean = true): void {
    this.saving = true;
    this.profilesService.updateConfiguration(this.generalInfoForm.value.id, configurationBody).subscribe(
      () => {
        this.initialGeneralInfoForm = this.generalInfoFormValue;
        if (manualNext) {
          if (this.generalInfoForm.value.isUniversal) {
            this.configurationStepper.selectedIndex = 2;
          } else {
            this.configurationStepper.next();
          }
        }
        this.navigateToStep(this.queryParams);
        this.saving = false;
        this.cd.detectChanges();
      },
      () => {
        this.configurationStepper.selectedIndex = 0;
        this.saving = false;
      }
    );
  }

  private updateAssignmentEntities(configurationBody: ConfigurationBody, manualNext: boolean = true): void {
    // if (!isEqual(this.initForm.assignmentEntities, this.form.value.assignmentEntities)) {
    this.saving = true;
    this.profilesService.updateConfiguration(this.generalInfoForm.value.id, configurationBody).subscribe(
      () => {
        this.saving = false;
        this.initForm.assignmentEntities = JSON.parse(JSON.stringify(this.form.value.assignmentEntities));
        if (manualNext) {
          this.configurationStepper.next();
        }
        this.navigateToStep(this.queryParams);
        this.cd.detectChanges();
      },
      () => {
        this.configurationStepper.selectedIndex = 1;
        this.saving = false;
      }
    );
    // }
  }

  private processProductItems(manualNext: boolean) {
    const { addedAssignmentEntities, assignmentEntities, removalAssignmentEntities } =
      this.getChangedAssignmentEntities();

    const isAssignmentEntitesChanged =
      assignmentEntities?.length > 0 || removalAssignmentEntities?.length > 0 || addedAssignmentEntities?.length > 0;

    if (this.generalInfoForm.value.isUniversal) {
      if (manualNext) {
        this.configurationStepper.next();
      }
      this.navigateToStep(this.queryParams);
      return;
    }

    if (
      this.form.value.assignmentEntities.length > 0 &&
      isEqual(this.initForm.assignmentEntities, this.form.value.assignmentEntities)
    ) {
      if (manualNext) {
        this.configurationStepper.next();
      }
    } else if (isAssignmentEntitesChanged) {
      this.validateProductItem(assignmentEntities, removalAssignmentEntities, addedAssignmentEntities, manualNext);
      return;
    }

    if (manualNext) {
      this.configurationStepper.next();
    }
  }

  public processSelectProfile(isProceed: boolean = false): void {
    const selectedProfiles = this.form.value.profiles.filter((profile: ProfileSelection) => profile.selected);
    if (selectedProfiles.length > 0 && !isEqual(this.initForm.profiles, this.form.value.profiles)) {
      const deselectedProfiles = this.initForm.profiles.filter(
        (profile: ProfileSelection) =>
          !selectedProfiles.map((item: ProfileSelection) => item.value).includes(profile.value)
      );
      const addedProfiles = selectedProfiles.filter(
        (profile: ProfileSelection) =>
          !this.initForm.profiles
            .filter((initProfile: ProfileSelection) => initProfile.selected)
            .map((item: ProfileSelection) => item.value)
            .includes(profile.value)
      );

      if (deselectedProfiles.length > 0) {
        this.removeArtifact(deselectedProfiles, selectedProfiles, isProceed);
      }

      if (addedProfiles.length > 0) {
        this.addArtifact(addedProfiles, isProceed);
      }
      this.initForm.profiles = this.form.value.profiles;
    } else if (isProceed) {
      this.isProfilesSetup = true;
      this.cd.detectChanges();
      this.navigateToStep(this.selectedProfiles.length > 1 ? this.selectedProfiles[0].path : undefined);
    } else {
      this.resetForm();
      this.router.navigateByUrl('/configurations');
    }
  }

  private removeArtifact(
    deselectedProfiles: ProfileSelection[],
    selectedProfiles: ProfileSelection[],
    isProceed: boolean
  ): void {
    const removedArtifact = deselectedProfiles.map((profile: ProfileSelection) => profile.type);
    this.saving = true;
    this.profilesService
      .deleteArtifact(this.generalInfoForm.value.id, this.generalInfoForm.value.revision.version, removedArtifact[0])
      .subscribe(
        () => {
          this.saving = false;
          const items = this.form.value.artifacts.filter((item: any) => item.type !== removedArtifact[0]);
          this.processArtifactChange(isProceed, items);
        },
        () => {
          deselectedProfiles.forEach((profile: ProfileSelection) => {
            profile.selected = true;
          });
          const previousSelectedProfileState = [...selectedProfiles, ...deselectedProfiles];
          this.form.patchValue({ profiles: previousSelectedProfileState });
          this.initForm.profiles = this.form.value.profiles;
          this.saving = false;
          this.cd.detectChanges();
        }
      );
  }

  private addArtifact(addedProfiles: ProfileSelection[], isProceed: boolean): void {
    let blankArtifactsToBeGenerated = addedProfiles
      .map((profile: ProfileSelection) => profile.profileTypesForActivationCall!)
      .flat()
      .filter((artifact: string) => {
        if (this.isPCMDevice) return true;
        return artifact !== PROFILES_TYPES.mh;
      });

    if (
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMX &&
      addedProfiles.map((profile: ProfileSelection) => profile.type).includes(PROFILES_TYPES.telemetry)
    ) {
      blankArtifactsToBeGenerated = [...blankArtifactsToBeGenerated, PROFILES_TYPES.gateway];
    }

    const artifactRequest: BlankArtifactRequest = {
      configurationId: this.generalInfoForm.value.id,
      version: this.generalInfoForm.value.revision.version,
      artifactTypes: blankArtifactsToBeGenerated
    };
    this.saving = true;
    this.profilesService.generateEmptyArtifacts(artifactRequest).subscribe(items => {
      this.saving = false;
      const data = [...items.items, ...this.form.value.artifacts];
      this.processArtifactChange(isProceed, data);
    });
  }

  public getCombinedParamListForGenerate(): Parameter[] {
    // Combine all parameters into one list with added aretifactId
    const parameterTypes = [PARAMETERS_TYPES.can, PARAMETERS_TYPES.signal, PARAMETERS_TYPES.complex];
    let combinedParamList = parameterTypes.flatMap(type =>
      this.form.value[`${type.toLowerCase()}Parameters`].map((param: Parameter) => ({
        ...param,
        artifactId: !!param.artifactId
          ? param.artifactId
          : getArtifactId(this.formValue.artifacts, this.generalInfoFormValue.deviceType, type)
      }))
    );

    // Remove canId for parameters with negative canId(tempID as no canId is generated yet)
    // Remove metrics and usedInTemplate as not needed in generate call
    combinedParamList.forEach((param: any) => {
      if (param.canId! < 0) {
        delete param.canId;
      }
      delete param.metrics;
      delete param.usedInTemplate;
      delete param.isEdited;
      delete param.deviceType;
    });

    return combinedParamList;
  }

  public mapComplexParamOperandId(filteredComplexParams: Parameter[], data: Parameter[]): void {
    // Map complex parameters operandA and operandB if OperandId is has negative id.
    if (filteredComplexParams?.length > 0) {
      filteredComplexParams.forEach(complexParam => {
        [...this.formValue.canParameters, ...this.formValue.signalParameters].forEach(nonComplexParam => {
          const mapOperandId = (operand: any) => {
            if (operand.id < 0 && operand?.id === nonComplexParam.canId) {
              const operandId = data.find(
                param =>
                  param.familyCode === nonComplexParam.familyCode &&
                  param.parameterGroup === nonComplexParam.parameterGroup
              )?.canId;
              // if Templated ID is not found then assign canID to operand ID else try to find by name and parameterType
              operand.id =
                operandId ||
                data.find(
                  param => param.name === operand?.name && param.parameterType === nonComplexParam.parameterType
                )?.canId;
            }
          };
          // Map operandA and operandB
          mapOperandId(complexParam.operandA);
          mapOperandId(complexParam.operandB);
        });
      });
    }
  }

  // Update complex parameters after generate call
  public updateComplexParamAfterGenerate(data: Parameter[]): void {
    const complexParameter = [...data.filter(param => param.parameterType === PARAMETERS_TYPES.complex)];
    if (complexParameter.length > 0) {
      if (this.isPCMXOrPCMRDevice) {
        // Map metrics for PCMX complex parameters
        data.forEach((param: Parameter) => {
          const paramMetric = [...this.formValue.complexParameters].find(
            x => x.familyCode === param.familyCode && x.parameterGroup === param.parameterGroup
          ).metrics;
          if (paramMetric) {
            param.metrics = paramMetric;
          }
        });
      }
      this.form.patchValue({
        complexParameters: complexParameter
      });
    }
  }

  public updateAndCallArtifactsService(
    artifactsBody: ArtifactsBody,
    activateRevisionBody: ActivateArtifactsBody
  ): Observable<Artifacts[] | Artifacts> {
    const selectedProfileIndex = this.selectedProfileIndex;

    if (selectedProfileIndex === 1) {
      return this.handleProfileIndexOne(activateRevisionBody, artifactsBody);
    }

    const combinedParamList = this.getCombinedParamListForGenerate();
    const { filteredCanAndSignalParams, filteredComplexParams } = this.filterParameters(combinedParamList);

    if (this.isPCMXOrPCMRDevice) {
      return this.handlePCMXandRIOTDevice(
        activateRevisionBody,
        filteredCanAndSignalParams,
        filteredComplexParams,
        selectedProfileIndex
      );
    } else {
      return this.handleOtherDevices(
        activateRevisionBody,
        artifactsBody,
        filteredCanAndSignalParams,
        filteredComplexParams,
        selectedProfileIndex
      );
    }
  }

  private handleProfileIndexOne(
    activateRevisionBody: ActivateArtifactsBody,
    artifactsBody: ArtifactsBody
  ): Observable<Artifacts[] | Artifacts> {
    if (this.isPCMXOrPCMRDevice) {
      return this.updateArtifactsForPcmxDevice(
        activateRevisionBody.configurationId,
        activateRevisionBody.version as number,
        this.selectedProfileIndex
      );
    } else {
      return this.updateArtifacts(
        activateRevisionBody.configurationId,
        activateRevisionBody.version as number,
        artifactsBody,
        this.selectedProfileIndex
      );
    }
  }

  private handlePCMXandRIOTDevice(
    activateRevisionBody: ActivateArtifactsBody,
    filteredCanAndSignalParams: Parameter[],
    filteredComplexParams: Parameter[],
    selectedProfileIndex: number
  ): Observable<Artifacts[] | Artifacts> {
    return this.parametersService
      .generateParametersBulk(filteredCanAndSignalParams, this.generalInfoFormValue.deviceType)
      .pipe(
        concatMap(data => {
          this.mapComplexParamOperandId(filteredComplexParams, data.items);
          this.patchFormValues(data.items);
          return filteredComplexParams.length > 0
            ? this.parametersService.generateParametersBulk(filteredComplexParams, this.generalInfoFormValue.deviceType)
            : of(data);
        }),
        switchMap(data => {
          this.updateComplexParamAfterGenerate(data.items);

          if (this.isRiotDevice) {
            const combinedMetricsList = this.generateMetricsForRIOT();
            this.deletedMetrics(combinedMetricsList);

            return this.parametersService.generateRIOTMetricBulk(combinedMetricsList).pipe(
              tap(resp => this.patchMetricValues(resp.metrics)),
              switchMap(() =>
                this.updateArtifactsForPcmxDevice(
                  activateRevisionBody.configurationId,
                  activateRevisionBody.version as number,
                  selectedProfileIndex
                )
              )
            );
          } else {
            return this.updateArtifactsForPcmxDevice(
              activateRevisionBody.configurationId,
              activateRevisionBody.version as number,
              selectedProfileIndex
            );
          }
        })
      );
  }

  private patchMetricValues(metricResp: RiotMetric[]) {
    const formList = [
      ...this.formValue.complexParameters,
      ...this.formValue.canParameters,
      ...this.formValue.signalParameters,
      ...this.formValue.gps
    ];

    const metricsMap = new Map<string, any>();

    formList.forEach(item => {
      const key = `${item.familyCode}|${item.parameterGroup}`;
      if (item.metrics) {
        metricsMap.set(key, item.metrics);
      }
    });

    metricResp.forEach(metricData => {
      const key = `${metricData.resource}|${metricData.device}`;
      const metrics = metricsMap.get(key);

      if (metrics) {
        metrics.data = metricResp.filter(x => x.resource === metricData.resource && x.device === metricData.device);
      }
    });
  }

  public generateMetricsForRIOT(): RiotMetric[] {
    const parameterTypes = [
      PARAMETERS_TYPES.can.toLowerCase() + 'Parameters',
      PARAMETERS_TYPES.signal.toLowerCase() + 'Parameters',
      PARAMETERS_TYPES.complex.toLowerCase() + 'Parameters',
      PARAMETERS_TYPES.gps.toLowerCase()
    ];

    const metricArtifactId = getArtifactId(
      this.formValue.artifacts,
      this.generalInfoFormValue.deviceType,
      PROFILES_TYPES.metrics
    );

    let combinedMetricsList: RiotMetric[] = parameterTypes.flatMap(type =>
      this.form.value[type].map((param: Parameter) => {
        // Check if metrics exist for the parameter
        if (param.metrics.data && param.metrics.data.length > 0) {
          return param.metrics.data.map((metric: any) => ({
            name: metric.name,
            device: param.parameterGroup,
            resource: param.familyCode,
            window: metric.window,
            function: metric.function,
            metricName: metric.metricName,
            category: param.parameterGroup,
            canId: param.canId,
            parameterId: param.id,
            configurationId: this.generalInfoForm.value.id,
            revision: this.generalInfoFormValue.revision.version,
            artifactId: metric.artifactId ? metric.artifactid : metricArtifactId,
            createdBy: null,
            updatedBy: null
          }));
        }
        return [];
      })
    );
    combinedMetricsList = combinedMetricsList.flat();

    return combinedMetricsList;
  }

  private handleOtherDevices(
    activateRevisionBody: ActivateArtifactsBody,
    artifactsBody: ArtifactsBody,
    filteredCanAndSignalParams: Parameter[],
    filteredComplexParams: Parameter[],
    selectedProfileIndex: number
  ): Observable<Artifacts[] | Artifacts> {
    return this.parametersService
      .generateParametersBulk(filteredCanAndSignalParams, this.generalInfoFormValue.deviceType)
      .pipe(
        concatMap(data => {
          this.mapComplexParamOperandId(filteredComplexParams, data.items);
          this.patchFormValuesWithoutArtifactId(data.items);
          return filteredComplexParams.length > 0
            ? this.parametersService.generateParametersBulk(filteredComplexParams, this.generalInfoFormValue.deviceType)
            : of(data);
        }),
        switchMap(data => {
          this.updateComplexParamAfterGenerate(data.items);
          return this.updateArtifacts(
            activateRevisionBody.configurationId,
            activateRevisionBody.version as number,
            artifactsBody,
            selectedProfileIndex
          );
        })
      );
  }

  private filterParameters(combinedParamList: Parameter[]): {
    filteredCanAndSignalParams: Parameter[];
    filteredComplexParams: Parameter[];
  } {
    const enrichedList = combinedParamList.map(param => ({
      ...param,
      configurationId: this.generalInfoFormValue.id,
      deviceType: this.generalInfoFormValue.deviceType,
      version: this.generalInfoFormValue.revision.version,
      lastVersion: this.generalInfoFormValue.revision.version,
      source: DATA_SOURCE.UI
    })) as any;

    return {
      filteredCanAndSignalParams: enrichedList.filter((param: any) => param.parameterType !== PARAMETERS_TYPES.complex),
      filteredComplexParams: enrichedList.filter((param: any) => param.parameterType === PARAMETERS_TYPES.complex)
    };
  }

  private patchFormValues(items: Parameter[]): void {
    // Map metrics for PCMX complex parameters
    items.forEach((param: Parameter) => {
      const paramMetric = [...this.formValue.canParameters, ...this.formValue.signalParameters].find(
        x => x.familyCode === param.familyCode && x.parameterGroup === param.parameterGroup
      )?.metrics;
      if (paramMetric) {
        param.metrics = paramMetric;
      }
    });
    this.form.patchValue({
      canParameters: items.filter(param => param.parameterType === PARAMETERS_TYPES.can),
      signalParameters: items.filter(param => param.parameterType === PARAMETERS_TYPES.signal)
    });
  }

  private patchFormValuesWithoutArtifactId(items: Parameter[]): void {
    this.form.patchValue({
      canParameters: items
        .filter(param => param.parameterType === PARAMETERS_TYPES.can)
        .map((param: any) => {
          const { artifactId, ...rest } = param;
          return rest;
        }),
      signalParameters: items
        .filter(param => param.parameterType === PARAMETERS_TYPES.signal)
        .map((param: any) => {
          const { artifactId, ...rest } = param;
          return rest;
        })
    });
  }

  public onProfileStepperChanged(activeIndex: number) {
    if (activeIndex === 1 && !this.saving) {
      this.create('Draft', BUTTON_NAVIGATION_ORIGIN.proceed);
    } else if (activeIndex === 0 && !this.saving) {
      this.create('Draft', BUTTON_NAVIGATION_ORIGIN.back);
    }
  }

  public discard(): void {
    const dialogRef = this.cnhDialog.open(RouterLeaveConfirmDialogComponent, {
      width: CnhDialogSize.S,
      data: {
        header: 'Are you sure you want to discard this configuration?',
        message:
          '<b>This configuration and any profiles will be deleted.</b><br/><br/>Are you sure you want to proceed?',
        acceptLabel: 'Yes, Discard'
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        this.profilesService
          .deleteConfiguration(this.generalInfoFormValue.id)
          .pipe(take(1))
          .subscribe(() => {
            this.resetForm();
            this.showSuccessMessage(`Configuration ${this.generalInfoFormValue.name} was successfully deleted`);
            this.router.navigate(['/configurations']);
          });
      }
    });
  }

  private processArtifactChange(isProceed: boolean, artifacts: BlankArtifact[]): void {
    if (isProceed) {
      if (this.selectedProfiles.length === 1) {
        this.form.patchValue({ duties: [], longIdleThresholdSec: null });
      }
      this.isProfilesSetup = true;
      this.form.patchValue({ artifacts: artifacts });

      if (!this.isPCMXOrPCMRDevice) {
        this.form.patchValue({
          lines: (artifacts.find(artifact => artifact.type === PROFILES_TYPES.can)?.content as any)?.canLines || []
        });
      }
      this.cd.detectChanges();
      this.navigateToStep(this.selectedProfiles.length > 1 ? this.selectedProfiles[0].path : undefined);
    } else {
      this.showSuccessMessage(`Configuration ${this.generalInfoFormValue.name} was successfully saved.`);
      this.resetForm();
      this.router.navigateByUrl('/configurations');
    }
  }

  public setPreviousForm(): void {
    const deepCopyFormValues = (formValues: any): any => {
      return JSON.parse(JSON.stringify(formValues));
    };
    this.prevCanParametersForm = deepCopyFormValues(this.formValue.canParameters);
    this.prevSignalParametersForm = deepCopyFormValues(this.formValue.signalParameters);
    this.prevComplexParametersForm = deepCopyFormValues(this.formValue.complexParameters);
    this.prevGPSParametersForm = deepCopyFormValues(this.formValue.gps);
    this.prevLinesParametersForm = deepCopyFormValues(this.formValue.lines);
    this.prevDutyParametersForm = deepCopyFormValues(this.formValue.duties);
    this.prevLongIdleThresholdSec = this.formValue.longIdleThresholdSec;
  }

  private deletedMetrics(combinedMetricsList: RiotMetric[]) {
    const updateMetricNames = new Set(combinedMetricsList.map(item => item.name));

    if (this.initialMetrics && this.initialMetrics.length > 0) {
      const riotMetricIds = this.initialMetrics
        .filter(item => item.name !== null && !updateMetricNames.has(item.name))
        .map(item => item.name);

      if (riotMetricIds.length > 0) {
        // this.parametersService
        //   .deleteMetricByIds(riotMetricIds)
        //   .pipe(takeUntil(this.unsubscribeAll))
        //   .subscribe(() => {});
      }
    }
  }

  private getChangedAssignmentEntities() {
    const initialEntities = this.initForm.assignmentEntities || [];
    const currentEntities = this.formValue.assignmentEntities || [];

    const initialEntitiesMap = new Map(initialEntities.map((entity: ProductType) => [entity.name, entity]));

    const addedAssignmentEntities: ProductType[] = [];
    const assignmentEntities: ProductType[] = [];
    const removalAssignmentEntities: ProductType[] = [];

    currentEntities.forEach((currentEntity: ProductType) => {
      const matchingObj = initialEntitiesMap.get(currentEntity.name);

      if (matchingObj) {
        //Note: If the entity exists in initial, check for modifications (updated)
        if (currentEntity.livestreamMode !== matchingObj.livestreamMode || currentEntity.type !== matchingObj.type) {
          assignmentEntities.push(currentEntity);
        }
      } else {
        //Note: If the entity doesn't exist in initial, it's considered added
        addedAssignmentEntities.push(currentEntity);
      }
    });

    const currentEntityNames = new Set(currentEntities.map((entity: ProductType) => entity.name));
    initialEntities.forEach((initialEntity: ProductType) => {
      if (!currentEntityNames.has(initialEntity.name)) {
        removalAssignmentEntities.push(initialEntity);
      }
    });

    return {
      addedAssignmentEntities,
      assignmentEntities,
      removalAssignmentEntities
    };
  }
}
