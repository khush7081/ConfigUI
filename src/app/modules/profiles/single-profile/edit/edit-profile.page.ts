import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { forkJoin, iif, Observable, of, Subject } from 'rxjs';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { concatMap, mergeMap, switchMap, takeUntil, tap } from 'rxjs/operators';
import { MenuItem, MessageService } from '@cnh/design-system/api';
import {
  ActivateArtifactsBody,
  Artifacts,
  AssignmentResponse,
  GeneralConfiguration,
  LinesParameters,
  ProfileSelection,
  Revision,
  RevisionBody
} from '../../services/profiles.model';
import { ProfilesService } from '../../services/profiles.service';
import { getMessageDisplayTime, isEqual } from '../../../../utils/utils';
import { AbstractControl, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import {
  getCanParametersIds,
  getComplexParametersIds,
  getDutyFormData,
  getDutyRequestData,
  getLinesParameters,
  getProfileParameter,
  getRIOTTelemetryBody,
  getSignalParametersIds,
  getEdgexTelemetryBody,
  isMhProfileAllowed,
  setMetrics,
  setUpdatedProfilesConfig,
  getMetricsBody,
  getRIOTDutyTreeFormData,
  getArtifactId,
  updateCanIdInDuties,
  updateCanIdInDutyTree
} from '../../profiles-utils/profiles-utils';
import { CREATE_CONFIGURATION } from '@constants/breadcrumbs.constants';
import { SetupProfileComponent } from '../components/setup-profile/setup-profile.component';
import {
  BUS_ATTRIBUTE_DATA,
  BUTTON_NAVIGATION_ORIGIN,
  DEFAULT_PARAMETER_LINES_BY_DEVICE,
  DEVICE_PROFILE_MAP,
  DEVICE_TYPES,
  GPS_GRID_DATA,
  PCM_DEVICE_PROFILES
} from '@constants/profiles.constants';
import { ArtifactCommonData, UpdateArtifactsParams } from '@interfaces/configurations.interface';
import { ParametersService } from '../../../parameters/services/parameters.service';
import { Parameter, ParametersResponse } from '../../../parameters/services/parameters.models';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { RouterLeaveConfirmDialogComponent } from '../../../../shared/ui/dialogs/router-leave-confirm-dialog/router-leave-confirm-dialog.component';
import { DATA_SOURCE, PARAMETERS_TYPES, PROFILES_TYPES } from '@constants/general.constants';
import { FEATURE_TYPE } from '@constants/feature-toggle';
import { FeatureToggleService } from 'src/app/shared/services/feature-toggle/feature-toggle.service';
import { CPMValidators } from 'src/app/shared/validators/validators';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { RiotMetric } from '@interfaces/general.interface';

@Component({
  selector: 'cpm-edit-profile',
  templateUrl: './edit-profile.page.html',
  styleUrls: ['../create/create-profile-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditProfilePage implements OnInit, OnDestroy {
  @ViewChild('profilesSetupRef') profilesSetupRef!: SetupProfileComponent;
  @ViewChild('commentModalRef') commentModalRef!: TemplateRef<CnhDialog>;
  public currentVersion!: number;
  public configId!: string;
  public IsActiveRevision: boolean = false;
  public configurationData: GeneralConfiguration | null = null;
  public readonlyMode: boolean = false;
  public isLoading: boolean = false;
  public saving: boolean = false;
  public initialMetrics: any[] = [];
  public generalInfoForm: UntypedFormGroup = new UntypedFormGroup({
    deviceType: new UntypedFormControl('')
  });
  public form: UntypedFormGroup = new UntypedFormGroup({
    deviceType: new UntypedFormControl(''),
    comment: new UntypedFormControl('', [Validators.required, Validators.maxLength(300)]),
    signalParameters: new UntypedFormControl([]),
    complexParameters: new UntypedFormControl([]),
    gps: new UntypedFormControl([]),
    canParameters: new UntypedFormControl([], [Validators.required]),
    lines: new UntypedFormControl([]),
    duties: new UntypedFormControl({}),
    dutyTree: new UntypedFormControl(null, [CPMValidators.completedTree, Validators.required]),
    profiles: new UntypedFormControl([]),
    longIdleThresholdSec: new UntypedFormControl(null, [Validators.required])
  });
  public breadcrumbs: MenuItem[] = CREATE_CONFIGURATION;
  private unsubscribeAll: Subject<void> = new Subject();
  private saveAs!: string;
  private initialForm!: { [key: string]: string | [] };
  public isProfilesSetup: boolean = true;

  private prevCanParametersForm!: { [key: string]: string | [] };
  private prevSignalParametersForm!: { [key: string]: string | [] };
  private prevComplexParametersForm!: { [key: string]: string | [] };
  private prevGPSParametersForm!: { [key: string]: string | [] };
  private prevLinesParametersForm!: { [key: string]: string | [] };
  private prevDutyParametersForm!: { [key: string]: string | [] };
  private prevLongIdleThresholdSec!: number;
  private hasPendingRevision!: boolean;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private profilesService: ProfilesService,
    private parametersService: ParametersService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef,
    private cnhDialog: CnhDialog,
    private featureToggle: FeatureToggleService,
    private shareDataService: SharedDataService
  ) {}

  get isRiotDevice(): boolean {
    return this.configurationData!.configuration.deviceType === DEVICE_TYPES.PCMR;
  }

  get isPCMXOrPCMRDevice(): boolean {
    return (
      this.configurationData!.configuration.deviceType === DEVICE_TYPES.PCMX ||
      this.configurationData!.configuration.deviceType === DEVICE_TYPES.PCMR
    );
  }

  get isPCMDevice(): boolean {
    return (
      this.configurationData!.configuration.deviceType === DEVICE_TYPES.PCM ||
      this.configurationData!.configuration.deviceType === DEVICE_TYPES.PCMF
    );
  }

  get deviceType(): string {
    return this.configurationData!.configuration.deviceType;
  }

  get selectedProfiles(): ProfileSelection[] {
    return this.form.value.profiles.filter((profile: ProfileSelection) => profile.selected);
  }

  get routeParams(): Params {
    return this.route.snapshot.params;
  }

  get selectedProfileIndex() {
    return this.profilesSetupRef?.profilesStepper?.selectedIndex === undefined
      ? 0
      : this.profilesSetupRef.profilesStepper.selectedIndex;
  }

  get isVisibleActivateButton(): boolean {
    return (
      !this.readonlyMode &&
      !this.isLoading &&
      (this.selectedProfiles?.length === 1 ||
        (this.profilesSetupRef?.profilesStepper &&
          this.profilesSetupRef.profilesStepper?.selectedIndex ===
            this.profilesSetupRef.profilesStepper.steps?.length - 1)) &&
      !(
        this.routeParams.profile === 'duty' &&
        this.configurationData?.artifacts.can.status === 'Draft' &&
        this.configurationData?.artifacts.can.status === 'Draft'
      )
    );
  }

  get formValue() {
    return this.form.getRawValue();
  }

  ngOnInit(): void {
    const { activerevision, haspending, version, id } = this.routeParams;

    this.readonlyMode = !this.router.url.includes('edit');
    this.IsActiveRevision = activerevision === 'true';
    this.hasPendingRevision = haspending === 'true';
    this.currentVersion = version ?? null;
    this.configId = id ?? null;

    this.getData();

    this.shareDataService
      .getErrorStatusObservable()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(errorStatus => {
        this.saving = !errorStatus;
        this.cd.detectChanges();
      });
  }

  public updateComment(comment: string): void {
    this.form.patchValue({ comment });

    this.form.controls.comment.markAsDirty();

    if (this.form.controls.comment.invalid) {
      return;
    }

    this.saveRevision(this.saveAs);
    this.cnhDialog.closeAll();
  }

  public save(saveAs: string, origin?: string): void {
    this.saveAs = saveAs;
    if (!this.readonlyMode) {
      this.saving = true;
      // Check if form is valid based on the selected index. If not valid, show error message and return
      if (!this.validateFormOnSave()) {
        this.saving = false;
        return;
      }

      // On stepper change check if any changes were made, If yes than procced for save
      if (!this.isValidStepperChanged(origin)) {
        this.saving = false;
        return;
      }

      this.form.patchValue({ comment: null });
      this.form.controls.comment.markAsPristine();

      if (origin === BUTTON_NAVIGATION_ORIGIN.proceed || origin === BUTTON_NAVIGATION_ORIGIN.back) {
        this.saveRevision(this.saveAs, origin);
      } else {
        this.cnhDialog
          .open(this.commentModalRef, {
            width: CnhDialogSize.S
          })
          .closed.subscribe(() => {
            this.saving = false;
            this.cd.detectChanges();
          });
      }
    } else {
      if (origin === BUTTON_NAVIGATION_ORIGIN.proceed) {
        this.profilesSetupRef.profilesStepper.next();
      } else {
        this.profilesSetupRef.profilesStepper.previous();
      }
    }
  }

  private validateFormOnSave(): boolean {
    if (this.saveAs === 'Active') {
      if (this.hasPendingRevision) {
        this.showErrorMessage(
          'Profile cannot be activated, there is already a pending revision for this configuration'
        );
        return false;
      }

      if (this.isPCMXOrPCMRDevice) {
        const metricData = getMetricsBody(this.form.value, this.deviceType);
        if (metricData.length === 0) {
          this.showErrorMessage('Add atleast one metric to activate the configuration.');
          return false;
        }
      }

      // Neccesary steps on index 0
      this.validateFormControl(this.form.controls.canParameters); // neccesary validation on index 0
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
            (this.configurationData?.artifacts?.duty && this.form.controls.longIdleThresholdSec.invalid) ||
            (!(this.configurationData!.configuration.deviceType === DEVICE_TYPES.CM1X) && !hasIdle)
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

  private isValidStepperChanged(origin?: string): boolean {
    if (this.selectedProfileIndex === 1 && origin === BUTTON_NAVIGATION_ORIGIN.back) {
      const config = this.prevDutyParametersForm.configs as any;
      const isDutyEqual = !this.isPCMXOrPCMRDevice
        ? isEqual(this.prevDutyParametersForm, this.formValue.duties) &&
          this.prevLongIdleThresholdSec === this.formValue.longIdleThresholdSec
        : isEqual(config?.duty?.Model, this.formValue.duties?.configs?.duty?.Model) &&
          isEqual(config?.duty?.Conditions, this.formValue.duties?.configs?.duty?.Conditions);

      if (isDutyEqual) {
        this.back();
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
      this.profilesSetupRef.profilesStepper.next();
      return false;
    }
    return true;
  }

  public onCancel(): void {
    this.router.navigate(['/configurations'], {
      queryParams: {
        isVisibleOnTop: true,
        configId: this.configurationData?.configuration.id
      }
    });
  }

  private saveRevision(saveAs: string, origin?: string): void {
    this.saving = true;
    this.cd.detectChanges();
    const profileConfig = !this.isPCMXOrPCMRDevice
      ? setUpdatedProfilesConfig(
          this.configurationData!.artifacts as { can: Artifacts },
          this.routeParams.profile,
          saveAs
        )
      : {
          activateArtifactsList: []
        };

    const revisionBody: RevisionBody = {
      comment: this.form.value.comment,
      isVisibleOnUI: true
    };

    const artifactContent: ArtifactCommonData = {
      schema_version: '1.0',
      profileName: this.configurationData!.configuration.name,
      tag: this.deviceType,
      faultCatalog: this.configurationData!.configuration.faultCatalog,
      description: this.configurationData!.configuration.description,
      revision: String(this.configurationData!.revision.version),
      isUniversal: this.configurationData!.configuration.isDefault,
      models: this.configurationData!.artifacts.can?.content.models,
      minSoftwareVersion: this.configurationData!.configuration.minSoftwareVersion
    };

    this.updateAndCallArtifactsService(revisionBody, profileConfig, artifactContent)
      .pipe(
        switchMap(artifacts =>
          iif(
            () => saveAs === 'Active',
            this.activateProfiles({
              configurationId: this.configId,
              version: Number(artifactContent.revision),
              artifactTypes: []
            }),
            of(artifacts)
          )
        ),
        takeUntil(this.unsubscribeAll)
      )
      .subscribe(
        () => {
          this.setPreviousForm();

          if (this.routeParams.profile === 'all') {
            this.showSuccessMessage(
              'Changes have been saved!',
              `Changes for ${
                this.configurationData!.configuration.name
              } configuration version have been saved successfully. New version has been created.`
            );
          } else {
            this.showSuccessMessage(
              'Changes have been saved!',
              `Changes for CAN Profile have been saved successfully. New version of configuration ${
                this.configurationData!.configuration.name
              } has been created.`
            );
          }

          if (saveAs === 'Active') {
            this.showSuccessMessage(
              `${this.routeParams.profile === 'all' ? 'Profiles' : 'CAN Profile'} for ${
                this.configurationData!.configuration.name
              } Configuration ${
                this.routeParams.profile === 'all' ? 'have' : 'has'
              } been activated and pending assignment!`
            );
          }

          if (origin === BUTTON_NAVIGATION_ORIGIN.back) {
            this.back();
          } else if (origin === BUTTON_NAVIGATION_ORIGIN.proceed) {
            this.profilesSetupRef.profilesStepper.next();
          } else {
            this.resetForm();
            this.router.navigate(['/configurations'], {
              queryParams: {
                isVisibleOnTop: true,
                configId: this.configurationData?.configuration.id
              }
            });
          }
          this.saving = false;
          this.cd.detectChanges();
        },
        () => {
          if (origin === BUTTON_NAVIGATION_ORIGIN.back) {
            this.profilesSetupRef.profilesStepper.next();
          } else if (origin === BUTTON_NAVIGATION_ORIGIN.proceed) {
            this.back();
          }
          this.saving = false;
          this.cd.detectChanges();
        }
      );
  }

  private updateArtifacts(
    params: UpdateArtifactsParams,
    selectedProfileIndex: number
  ): Observable<AssignmentResponse | Artifacts> {
    let { configurationId, version, artifactContent, updateCan, updateDuty, activateCan } = params;

    const canArtifactBody = {
      hash: this.configurationData!.artifacts.can.hash,
      content: {
        ...artifactContent,
        canParameters: {
          lines: getLinesParameters([...this.form.value.canParameters]).map(line => ({
            ...line,
            parameters: line.parameters.map(({ artifactId, condition, value, histValues, ...param }) => param)
          })),
          signalParameters: [...this.form.value.signalParameters].map(({ artifactId, ...param }) =>
            getProfileParameter(param)
          ),
          complexParameters: [...this.form.value.complexParameters].map(({ artifactId, ...param }) =>
            getProfileParameter(param)
          )
        },
        canLines: this.form.value.lines
      }
    };

    const dutyArtifactBody = {
      hash: this.configurationData!.artifacts.duty?.hash,
      content: {
        ...artifactContent,
        defaultStatus: 'ENGINE_ON_AG',
        longIdleThresholdSec: this.form.value.longIdleThresholdSec,
        duties: getDutyRequestData(this.form.value.duties)
      }
    };

    const selectedMhParameters = [...this.form.value.canParameters]
      .filter((parameter: Parameter) => parameter.mhVisible)
      .map(({ histValues, ...rest }) => ({
        ...rest,
        hist_values: histValues
      }));

    const mhArtifactBody = {
      hash: this.configurationData!.artifacts.can.hash,
      content: {
        ...artifactContent,
        canParameters: {
          lines: getLinesParameters([...selectedMhParameters]),
          signalParameters: [],
          complexParameters: []
        }
      }
    };

    updateCan = true;
    updateDuty = !!this.form.value.longIdleThresholdSec ? true : false;

    if (selectedProfileIndex === 1) {
      updateCan = false;
    }

    return this.profilesService
      .updateArtifacts(
        configurationId,
        version,
        updateCan ? PROFILES_TYPES.can : PROFILES_TYPES.duty,
        updateCan ? canArtifactBody : dutyArtifactBody
      )
      .pipe(
        mergeMap(response =>
          iif(
            () => updateCan && updateDuty,
            this.profilesService.updateArtifacts(configurationId, version, PROFILES_TYPES.duty, dutyArtifactBody),
            of(response)
          )
        ),
        mergeMap((response: Artifacts) =>
          iif(
            () => isMhProfileAllowed(artifactContent.tag) && updateCan,
            this.profilesService.updateArtifacts(configurationId, version, PROFILES_TYPES.mh, mhArtifactBody),
            of(response)
          )
        ),
        mergeMap(artifacts =>
          iif(
            () => activateCan,
            this.profilesService.activateArtifacts({
              configurationId,
              version,
              artifactTypes: [PROFILES_TYPES.can]
            }),
            of(artifacts)
          )
        )
      );
  }

  private updateArtifactsForPcmxDevice(configurationId: string, version: number, selectedProfileIndex: number) {
    const requests: Observable<Artifacts>[] = [];
    const telemetryBody = this.isRiotDevice
      ? (getRIOTTelemetryBody(this.form.value, this.configurationData?.artifacts, this.deviceType) as any)
      : getEdgexTelemetryBody(this.form.value, this.deviceType);
    let profileBodies: { [key: string]: any } = {
      ...telemetryBody
    };

    this.selectedProfiles.forEach(profile => {
      if (
        (selectedProfileIndex === 0 || selectedProfileIndex === undefined) &&
        [PROFILES_TYPES.telemetry, PROFILES_TYPES.metrics, PROFILES_TYPES.duty].includes(profile.type)
      ) {
        this.initialMetrics = this.isRiotDevice ? telemetryBody.METRICS.body.configurationBody.metrics : null;
        requests.push(
          ...profile
            .profileTypes!.filter(
              type => profileBodies[type]?.totalRecords || this.featureToggle.toggleOff(FEATURE_TYPE.PROFILETYPES, type)
            )
            .map(type => {
              const body = {
                type,
                hash: this.configurationData?.artifacts[type.toLowerCase()]?.hash as string,
                content: {
                  configs: profileBodies[type].body,
                  properties: this.configurationData?.artifacts[type.toLowerCase()].content.properties
                }
              };

              if (profile.type === PROFILES_TYPES.duty && !this.isRiotDevice) {
                body.content.properties = {
                  [Object.keys(profileBodies[type].body)[0]]: {
                    enabled: 'true'
                  }
                };
              }

              return this.profilesService.updateArtifacts(configurationId, version, type, body);
            })
        );
      } else if (selectedProfileIndex === 1 && profile.type === PROFILES_TYPES.duty) {
        requests.push(
          ...profile.profileTypes!.map(type =>
            this.profilesService.updateArtifacts(configurationId, version, type, {
              type,
              hash: this.configurationData?.artifacts[type.toLowerCase()]?.hash as string,
              content: {
                configs: profileBodies[type].body,
                properties: this.isRiotDevice
                  ? this.configurationData?.artifacts[type.toLowerCase()].content.properties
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

    return forkJoin(requests);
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

          if (this.deviceType === DEVICE_TYPES.PCMX) {
            artifactTypes.push(PROFILES_TYPES.gateway);
          }
        } else if (profile.type === PROFILES_TYPES.duty) {
          artifactTypes.push(...profile.profileTypes!);
        }
      });
    } else {
      artifactTypes = this.selectedProfiles.map((profile: ProfileSelection) => profile.type);
      if (this.isPCMDevice) {
        artifactTypes = [...artifactTypes, PROFILES_TYPES.mh];
        artifactTypes.push('GATEWAY_LOSSLESS', 'GATEWAY_CLOCK');
      }
    }

    return this.profilesService.activateArtifacts({
      ...body,
      artifactTypes
    });
  }

  private updateRevision(revisionBody: RevisionBody): Observable<Revision> {
    if (revisionBody.comment) {
      return this.profilesService.updateRevision(this.configId, this.currentVersion, revisionBody);
    } else {
      let revision: Revision = {
        artifacts: [],
        comment: '',
        version: 0,
        createdAt: '',
        createdBy: {
          email: '',
          firstName: '',
          lastName: ''
        },
        lastArtifactActivatedAt: '',
        lastArtifactActivatedBy: {
          email: '',
          firstName: '',
          lastName: ''
        },
        updatedAt: '',
        updatedBy: {
          email: '',
          firstName: '',
          lastName: ''
        }
      };
      return of(revision);
    }
  }

  private showSuccessMessage(summary: string, detail?: string): void {
    setTimeout(() => {
      this.messageService.add({
        detail,
        key: 'update-profile-msg',
        severity: 'success',
        summary,
        life: getMessageDisplayTime(`${summary} ${detail || ''}`)
      });
    });
  }

  private validateFormControl(control: AbstractControl): void {
    control.markAsDirty();
    control.markAsTouched();
    control.updateValueAndValidity();
  }

  public canDeactivate(): Observable<boolean> | Promise<boolean> | boolean {
    const isFormEqual = isEqual(
      {
        ...this.initialForm,
        profiles: null
      },
      {
        ...this.form.value,
        profiles: null
      }
    );

    if (isFormEqual) {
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

  public back(): void {
    this.profilesSetupRef.profilesStepper.previous();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  private resetForm(): void {
    this.form.reset(this.initialForm);
  }

  private showErrorMessage(summary: string, detail?: string): void {
    this.messageService.add({
      key: 'edit-profile-msg',
      severity: 'error',
      life: getMessageDisplayTime(summary),
      summary,
      detail
    });
  }

  private setProfiles(artifacts: Artifacts[]): void {
    let selectedProfiles: ProfileSelection[];

    if (this.isPCMXOrPCMRDevice) {
      selectedProfiles = DEVICE_PROFILE_MAP[this.deviceType].map(profile => ({
        ...profile,
        selected: artifacts.some(({ type }) => profile.profileTypes?.some(artifactType => artifactType === type))
      }));
    } else {
      selectedProfiles = PCM_DEVICE_PROFILES.map(item => ({
        ...item,
        selected: this.routeParams.profile === 'all' || this.routeParams.profile === item.value
      }));
    }

    this.form.patchValue({ profiles: selectedProfiles });
    this.cd.detectChanges();
  }

  private getArtifacts(id: string, version: number, profiles: string[]): Observable<Artifacts[]> {
    const artifacts: Observable<Artifacts>[] = profiles.map(profile => {
      return this.profilesService.getArtifacts(id, version, profile);
    });

    return forkJoin(artifacts) as Observable<Artifacts[]>;
  }

  private getParameters(parameters: number[]): Observable<ParametersResponse> {
    return this.parametersService.getParameters({
      filterModel: {
        canId: {
          filterType: 'set',
          values: parameters
        },
        profile: {
          filterType: 'set',
          values: ['CP'],
          operator: '='
        }
      },
      sortModel: [],
      limit: 1000,
      startRow: 0
    });
  }

  private getMetrics(metrics: string[]): Observable<any> {
    return this.parametersService.getMetrics({
      filterModel: {
        name: {
          filterType: 'set',
          values: metrics
        }
      },
      sortModel: [],
      limit: 1000,
      startRow: 0
    });
  }

  private getData(): void {
    this.isLoading = true;

    let revisionService =
      this.IsActiveRevision && !this.readonlyMode
        ? this.profilesService.createNewRevision(
            this.configId,
            typeof this.currentVersion === 'string' ? parseInt(this.currentVersion, 10) : this.currentVersion,
            false
          )
        : this.profilesService.getRevisionById(this.configId, this.currentVersion.toString());

    forkJoin([this.profilesService.getConfigurationById(this.configId), revisionService])
      .pipe(
        takeUntil(this.unsubscribeAll),
        mergeMap(([configuration, revision]) => {
          const profileTypes = DEVICE_PROFILE_MAP[configuration.deviceType].flatMap(profile => profile.profileTypes);
          const artifactTypes = revision.artifacts
            .filter(artifact => profileTypes.includes(artifact.type))
            .map(item => item.type);

          return forkJoin([
            of(configuration),
            of(revision),
            this.getArtifacts(this.routeParams.id, this.currentVersion, artifactTypes)
          ]);
        })
      )
      .subscribe(([configuration, revision, artifactsResponse]) => {
        const artifacts = artifactsResponse.reduce((acc: any, artifact) => {
          acc[artifact.type.toLowerCase()] = artifact;
          return acc;
        }, {});
        this.currentVersion = revision.version;
        this.configurationData = { configuration, revision, artifacts };
        this.setProfiles(artifactsResponse);

        let profileParameters: number[];

        profileParameters = this.getParamIdsFromArtifacts(artifacts);

        forkJoin({
          metricsData:
            !!artifacts.metrics && Object.keys(artifacts.metrics.content.configs.configurationBody).length > 0
              ? this.getMetrics(
                  artifacts.metrics.content.configs.configurationBody.metrics.map((metric: any) => metric.name)
                )
              : of(null),
          parameters: this.getParameters(profileParameters)
        })
          .pipe(takeUntil(this.unsubscribeAll))
          .subscribe(({ metricsData, parameters }) => {
            let gridData = [...parameters.items, ...GPS_GRID_DATA] as Parameter[];

            if (this.isPCMXOrPCMRDevice && (artifacts.telemetry || (artifacts.metrics && !!metricsData))) {
              this.initialMetrics = this.isRiotDevice
                ? metricsData.metrics
                : artifacts.telemetry.content.configs.telemetry?.Metrics;
              gridData = setMetrics(gridData, this.initialMetrics, this.isRiotDevice);
            }

            const parametersGroups = gridData.reduce((acc: { [key: string]: Parameter[] }, parameter) => {
              const group = acc[parameter.parameterType!];

              acc[parameter.parameterType!] = group ? [...group, parameter] : [parameter];

              return acc;
            }, {});

            this.generalInfoForm.patchValue({ deviceType: configuration.deviceType });

            this.form.patchValue({
              deviceType: configuration.deviceType,
              canParameters: parametersGroups[PARAMETERS_TYPES.can] || [],
              signalParameters: parametersGroups[PARAMETERS_TYPES.signal] || [],
              complexParameters: parametersGroups[PARAMETERS_TYPES.complex] || [],
              gps: parametersGroups[PARAMETERS_TYPES.gps] || [],
              lines: this.isPCMXOrPCMRDevice ? [] : this.configurationData!.artifacts.can.content.canLines,
              duties: !this.isPCMXOrPCMRDevice
                ? getDutyFormData(this.configurationData!.artifacts.duty?.content.duties || [])
                : this.isRiotDevice
                ? getRIOTDutyTreeFormData(this.configurationData!.artifacts.duty?.content)
                : this.configurationData!.artifacts.duty?.content ?? null,
              longIdleThresholdSec:
                this.configurationData!.artifacts.duty?.content.longIdleThresholdSec !== undefined
                  ? this.configurationData!.artifacts.duty?.content.longIdleThresholdSec
                  : null
            });
            this.initialForm = { ...this.form.value };
            this.setPreviousForm();
            this.isLoading = false;
            this.cd.detectChanges();
          });
      });
  }

  private setDefaultBusAttribute(): void {
    const parameterLines: number[] = DEFAULT_PARAMETER_LINES_BY_DEVICE[this.deviceType] ?? [];
    const lines = parameterLines.map(id => BUS_ATTRIBUTE_DATA[id]).filter(Boolean);

    this.form.patchValue({ lines });
    this.cd.detectChanges();
  }

  public updateAndCallArtifactsService(
    revisionBody: RevisionBody,
    profileConfig: any,
    artifactContent: ArtifactCommonData
  ): Observable<any> {
    let combinedParamList: Parameter[] = [];
    let filteredCanAndSignalParams: Parameter[] = [];
    let filteredComplexParams: Parameter[] = [];
    const selectedProfileIndex = this.selectedProfileIndex;
    if (selectedProfileIndex === 0 || this.routeParams.profile === 'can') {
      //return combinedParamList for generateParametersBulk with Added ArtifactId based on Software Type
      combinedParamList = this.getCombinedParamListForGenerate();

      filteredCanAndSignalParams = combinedParamList.filter(param => param.parameterType !== PARAMETERS_TYPES.complex);
      filteredComplexParams = combinedParamList.filter(param => param.parameterType === PARAMETERS_TYPES.complex);
    }

    return this.updateRevision(revisionBody).pipe(
      switchMap(() => {
        artifactContent.revision = this.currentVersion.toString();
        if (this.isPCMXOrPCMRDevice) {
          if (selectedProfileIndex === 1) {
            // No need to generate parameters, proceed directly to updateArtifactsForPcmxDevice. If user is on duty Profile
            return this.updateArtifactsForPcmxDevice(
              this.configurationData?.configuration.id!,
              this.currentVersion,
              selectedProfileIndex
            );
          } else {
            // Generate parameters for can and signal parameters
            return this.parametersService.generateParametersBulk(filteredCanAndSignalParams, this.deviceType).pipe(
              concatMap(data => {
                updateCanIdInDutyTree(this.form.value.dutyTree, data.items, this.form.value.duties);
                // this.profilesSetupRef.createInjector();

                this.mapComplexParamOperandId(filteredComplexParams, data.items);
                this.updateCanAndSignalWithBulkResp(data.items);

                // Map can and signal metrics which was deleted for generate call
                // data.items.forEach((param: Parameter) => {
                //   const paramMetric: any = [...this.formValue.canParameters, ...this.formValue.signalParameters].find(
                //     x => x.familyCode === param.familyCode && x.parameterGroup === param.parameterGroup
                //   ).metrics;
                //   if (paramMetric) {
                //     param.metrics = paramMetric;
                //   }
                // });

                // Update the form values
                // this.form.patchValue({
                //   canParameters: [...data.items.filter(param => param.parameterType === PARAMETERS_TYPES.can)],
                //   signalParameters: [...data.items.filter(param => param.parameterType === PARAMETERS_TYPES.signal)]
                // });

                // Conditionally call the second generateParametersBulk for complex parameters
                if (filteredComplexParams?.length > 0) {
                  return this.parametersService.generateParametersBulk(filteredComplexParams, this.deviceType);
                } else {
                  return of(data);
                }
              }),
              switchMap(data => {
                updateCanIdInDutyTree(this.form.value.dutyTree, data.items, this.form.value.duties);
                this.profilesSetupRef.createInjector();
                // Update complex parameters after generate call
                this.updateComplexParamAfterGenerate(data.items);
                if (this.isRiotDevice) {
                  const combinedMetricsList = this.generateMetricsForRIOT();
                  this.deletedMetrics(combinedMetricsList);

                  return iif(
                    () => combinedMetricsList.length > 0, // Condition if no metric avail
                    this.parametersService
                      .generateRIOTMetricBulk(combinedMetricsList)
                      .pipe(tap(resp => this.patchMetricValues(resp.metrics))),
                    of(null)
                  ).pipe(
                    switchMap(() =>
                      this.updateArtifactsForPcmxDevice(this.configId, this.currentVersion, selectedProfileIndex)
                    )
                  );
                } else {
                  // Call updateArtifactsForPcmxDevice
                  return this.updateArtifactsForPcmxDevice(this.configId, this.currentVersion, selectedProfileIndex);
                }
              })
            );
          }
        } else {
          if (selectedProfileIndex === 1 || this.routeParams.profile === 'duty') {
            return this.updateArtifacts(
              {
                configurationId: this.configId,
                version: this.currentVersion,
                artifactContent,
                ...profileConfig
              } as UpdateArtifactsParams,
              selectedProfileIndex
            );
          } else {
            return this.parametersService.generateParametersBulk(filteredCanAndSignalParams, this.deviceType).pipe(
              concatMap(data => {
                updateCanIdInDuties(this.form, data.items); //update oldCanId (for Signal and CAN Params) in duties with new canId in CM1X, PCM and PCMF

                this.mapComplexParamOperandId(filteredComplexParams, data.items);

                this.updateCanAndSignalWithBulkResp(data.items);

                // this.form.patchValue({
                //   canParameters: [...data.items.filter(param => param.parameterType === PARAMETERS_TYPES.can)],
                //   signalParameters: [...data.items.filter(param => param.parameterType === PARAMETERS_TYPES.signal)]
                // });

                // Conditionally call the second generateParametersBulk for complex parameters
                if (filteredComplexParams?.length > 0) {
                  return this.parametersService.generateParametersBulk(filteredComplexParams, this.deviceType);
                } else {
                  return of(data);
                }
              }),
              switchMap(data => {
                updateCanIdInDuties(this.form, data.items); //update oldCanId (for Signal and CAN Params) in duties with new canId in CM1X, PCM and PCMF

                this.updateComplexParamAfterGenerate(data.items);

                return this.updateArtifacts(
                  {
                    configurationId: this.configId,
                    version: this.currentVersion,
                    artifactContent,
                    ...profileConfig
                  } as UpdateArtifactsParams,
                  selectedProfileIndex
                );
              })
            );
          }
        }
      })
    );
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
    const currentComplexParams = this.form.value.complexParameters || [];
    const newComplexParams = data.filter(param => param.parameterType === PARAMETERS_TYPES.complex);
    if (newComplexParams.length > 0) {
      const editedComplexParams = currentComplexParams.filter((param: Parameter) => !param.isEdited);
      const updatedComplexParams = [...editedComplexParams, ...newComplexParams];
      this.form.patchValue({
        complexParameters: updatedComplexParams
      });
    }
  }

  public getCombinedParamListForGenerate(): Parameter[] {
    // Combine all parameters into one list with added aretifactId
    const parameterTypes = [PARAMETERS_TYPES.can, PARAMETERS_TYPES.signal, PARAMETERS_TYPES.complex];
    let combinedParamList = parameterTypes.flatMap(type =>
      this.form.value[`${type.toLowerCase()}Parameters`]
        .filter((param: Parameter) => param.isEdited)
        .map((param: Parameter) => ({
          ...param,
          artifactId: !!param.artifactId
            ? param.artifactId
            : getArtifactId(this.configurationData!.revision.artifacts, this.deviceType, type)
        }))
    );

    // Remove canId for parameters with negative canId(tempID as no canId is generated yet)
    // Remove  usedInTemplate and isEdited as not needed in generate call
    // set metrics name to null for parameters with negative canId (to generate new metrics)
    combinedParamList.forEach((param: any) => {
      if (param.canId! < 0) {
        delete param.canId;
        if (this.deviceType === DEVICE_TYPES.PCMR) {
          param.metrics?.data.forEach((metric: any) => (metric.name = null));
        }
      }
      // delete param.metrics;
      delete param.usedInTemplate;
      delete param.isEdited;
      delete param.deviceType;
    });

    const enrichedParamList = combinedParamList.map(param => ({
      ...param,
      configurationId: this.configId,
      deviceType: this.deviceType,
      version: !!param?.version ? param?.version : this.currentVersion,
      lastVersion: this.currentVersion,
      source: DATA_SOURCE.UI
    })) as any;
    return enrichedParamList;
  }

  public setPreviousForm(): void {
    const deepCopyFormValues = (formValues: any): any => {
      return JSON.parse(JSON.stringify(formValues));
    };
    this.prevCanParametersForm = deepCopyFormValues(this.formValue.canParameters);
    this.prevSignalParametersForm = deepCopyFormValues(this.formValue.signalParameters);
    this.prevComplexParametersForm = deepCopyFormValues(this.formValue.complexParameters);
    this.prevGPSParametersForm = deepCopyFormValues(this.formValue.gps);
    this.prevDutyParametersForm = deepCopyFormValues(this.formValue.duties);
    this.prevLinesParametersForm = deepCopyFormValues(this.formValue.lines);
    this.prevLongIdleThresholdSec = this.formValue.longIdleThresholdSec;
  }

  public onProfileStepperChanged(activeIndex: number): void {
    if (activeIndex === 1 && !this.saving) {
      this.save('Draft', BUTTON_NAVIGATION_ORIGIN.proceed);
    } else if (activeIndex === 0 && !this.saving) {
      this.save('Draft', BUTTON_NAVIGATION_ORIGIN.back);
    }
  }

  public getParamIdsFromArtifacts(artifacts: any): number[] {
    if (this.isPCMXOrPCMRDevice) {
      const canDriverPath = this.isRiotDevice
        ? artifacts.can_driver_spn?.content.configs.configurationBody?.devices
        : artifacts.can_driver?.content.configs['can-driver']?.profiles;
      const signalDriverPath = this.isRiotDevice
        ? artifacts.pf_driver?.content.configs.configurationBody?.devices
        : artifacts.pf_driver?.content.configs['pf-driver']?.profiles;
      const complexDriverPath = this.isRiotDevice
        ? artifacts.complex?.content.configs.configurationBody?.params
        : artifacts.complex?.content.configs.complex?.Params;
      return [
        ...getCanParametersIds(canDriverPath || []),
        ...getSignalParametersIds(signalDriverPath || []),
        ...getComplexParametersIds(complexDriverPath || [])
      ];
    } else {
      const canParameters: Parameter[] = [];
      artifacts.can.content.canParameters.lines.forEach((item: LinesParameters) => {
        canParameters.push(...item.parameters.map(param => ({ ...param, line: item.line })));
      });

      return [
        ...canParameters.map(({ id }) => id),
        ...artifacts.can.content.canParameters.signalParameters.map(({ id }: Parameter) => id),
        ...artifacts.can.content.canParameters.complexParameters.map(({ id }: Parameter) => id)
      ];
    }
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
      `${PARAMETERS_TYPES.can.toLowerCase()}Parameters`,
      `${PARAMETERS_TYPES.signal.toLowerCase()}Parameters`,
      `${PARAMETERS_TYPES.complex.toLowerCase()}Parameters`,
      PARAMETERS_TYPES.gps.toLowerCase()
    ];

    const metricArtifactId = getArtifactId(
      this.configurationData!.revision.artifacts,
      this.deviceType,
      PROFILES_TYPES.metrics
    );

    return parameterTypes.flatMap(type => {
      return (
        this.form.value[type]?.flatMap((param: Parameter) => {
          return (
            param.metrics?.data?.map((metric: any) => ({
              name: metric.name,
              // metric.artifactId === metricArtifactId || param.parameterType !== PARAMETERS_TYPES.gps
              //   ? metric.name
              //   : null,
              device: param.parameterGroup,
              resource: param.familyCode,
              window: metric.window,
              function: metric.function,
              metricName: metric.metricName,
              category: param.parameterGroup,
              canId: param.canId,
              // metric.artifactId === metricArtifactId || param.parameterType === PARAMETERS_TYPES.gps
              //   ? param.canId
              //   : null,
              parameterId: param.id,
              configurationId: this.configId,
              revision: this.currentVersion.toString(),
              artifactId: metricArtifactId, //metric.artifactId ? metric.artifactid : metricArtifactId,
              createdBy: null,
              updatedBy: null
            })) || []
          );
        }) || []
      );
    });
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

  private updateCanAndSignalWithBulkResp(data: Parameter[]): void {
    const currentCanParams = this.form.value.canParameters || [];
    const currentSignalParams = this.form.value.signalParameters || [];

    // merge edited + non Edited can parameters
    const nonEditedCanParams = currentCanParams.filter((param: Parameter) => !param.isEdited);
    const newCanParams = data.filter(param => param.parameterType === PARAMETERS_TYPES.can);
    const updatedCanParams = [...nonEditedCanParams, ...newCanParams];

    // merge edited + non Edited signal parameters
    const nonEditedSignalParams = currentSignalParams.filter((param: Parameter) => !param.isEdited);
    const newSignalParams = data.filter(param => param.parameterType === PARAMETERS_TYPES.signal);
    const updatedSignalParams = [...nonEditedSignalParams, ...newSignalParams];

    this.form.patchValue({
      canParameters: updatedCanParams,
      signalParameters: updatedSignalParams
    });
  }
}
