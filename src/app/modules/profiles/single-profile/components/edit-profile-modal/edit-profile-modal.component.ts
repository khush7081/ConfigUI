import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MessageService } from '@cnh/design-system/api';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system/kit/components/dialog';
import { CnhStepsComponent, STEPPER_GLOBAL_OPTIONS } from '@cnh/design-system/kit/components/steps';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { getMessageDisplayTime, isEqual, toKebabCase } from '../../../../../utils/utils';
import {
  Artifact,
  BlankArtifactRequest,
  Configuration,
  ConfigurationBody,
  ProfileSelection,
  Revision
} from '../../../services/profiles.model';
import { RouterLeaveConfirmDialogComponent } from '../../../../../shared/ui/dialogs/router-leave-confirm-dialog/router-leave-confirm-dialog.component';
import { ProfilesService } from '../../../services/profiles.service';
import { DEVICE_PROFILE_MAP, DEVICE_TYPE_DETAILS, DEVICE_TYPES, REVISION_STATUS } from '@constants/profiles.constants';
import {
  PRODUCT_ITEMS_TABS,
  PROFILES_TYPES,
  ASSIGNMENT_ACTION_MODE,
  PRODUCT_ITEM_TYPES
} from '@constants/general.constants';
import { InputOption, ProductType } from '@interfaces/general.interface';
import { getProfileBasedOnDeviceType } from '../../../profiles-utils/profiles-utils';
import { Router } from '@angular/router';
import { ProductTypeTabs } from '@interfaces/tabs.interface';
import { FEATURE_TYPE } from '@constants/feature-toggle';
import { FeatureToggleService } from 'src/app/shared/services/feature-toggle/feature-toggle.service';
import { CPMValidators } from 'src/app/shared/validators/validators';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { ProductItemErrorDialogComponent } from 'src/app/shared/ui/dialogs/product-item-error-dialog/product-item-error-dialog.component';
import { StepperSelectionEvent } from '@angular/cdk/stepper';

@Component({
  selector: 'cpm-edit-profile-modal',
  templateUrl: './edit-profile-modal.component.html',
  styleUrls: ['./edit-profile-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: STEPPER_GLOBAL_OPTIONS,
      useValue: { displayDefaultIndicatorType: false }
    }
  ]
})
export class EditProfileModalComponent implements OnInit, OnDestroy {
  public action: string = ASSIGNMENT_ACTION_MODE.edit;
  public tabs: ProductTypeTabs[] = PRODUCT_ITEMS_TABS.filter(tab =>
    tab.supportedDeviceTypes.includes(this.data.configuration.deviceType)
  );
  public profilesForm: UntypedFormGroup = new UntypedFormGroup({
    profiles: new UntypedFormControl([], [Validators.required])
  });
  public configuration!: Configuration;
  public lastRevision!: Revision;
  public deviceTypes: InputOption[] = DEVICE_TYPE_DETAILS;
  public isConflictCheckRequired: boolean = false;

  constructor(
    @Inject(DIALOG_DATA) public data: { configuration: Configuration },
    private cd: ChangeDetectorRef,
    private dialog: CnhDialog,
    private dialogRef: DialogRef,
    private profilesService: ProfilesService,
    private messageService: MessageService,
    private router: Router,
    private featureToggle: FeatureToggleService,
    private shareDataService: SharedDataService
  ) {}
  public faultCatalogList: string[] = [];
  private unsubscribeAll: Subject<void> = new Subject();
  public saving: boolean = false;
  public searchBy: boolean = false;

  public generalInformationForm: UntypedFormGroup = new UntypedFormGroup({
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
    minSoftwareVersion: new UntypedFormControl(null, [CPMValidators.minSoftwareVersionPattern]),
    faultCatalog: new UntypedFormControl(''),
    isUniversal: new UntypedFormControl({
      value: '',
      disabled: true
    }),
    deviceType: new UntypedFormControl(
      {
        value: '',
        disabled: true
      },
      [Validators.required]
    ),
    assignmentEntitiesCount: new UntypedFormControl(0)
  });
  public assignmentEntitiesForm: UntypedFormGroup = new UntypedFormGroup({
    assignmentEntities: new UntypedFormControl([], [Validators.required])
  });
  public isVisibleUniversalMessageForAssignmentEntities: boolean = false;
  public isLoading: boolean = false;
  @ViewChild('stepsRef', { static: false })
  public steps!: CnhStepsComponent;
  public activeRevision!: Revision;
  private initialGeneralInformationForm: Record<string, unknown> = {};
  public initialAssignmentEntitiesForm: { assignmentEntities: ProductType[] } = {
    assignmentEntities: []
  };
  private initialProfilesForm: string[] = [];

  private assignmentEntitiesChanged(): boolean {
    const { addedAssignmentEntities, assignmentEntities, removalAssignmentEntities } =
      this.getChangedAssignmentEntities();

    return addedAssignmentEntities.length > 0 || assignmentEntities.length > 0 || removalAssignmentEntities.length > 0;
  }

  get searchByStatus(): boolean {
    return (
      this.initialAssignmentEntitiesForm?.assignmentEntities?.length > 0 &&
      this.initialAssignmentEntitiesForm?.assignmentEntities[0]?.type === PRODUCT_ITEM_TYPES.vin
    );
  }

  get profilesChanged(): boolean {
    return !isEqual(
      this.initialProfilesForm.sort(),
      this.profilesForm.value.profiles
        .filter((item: any) => item.selected)
        .map((item: any) => item.value)
        .sort()
    );
  }

  get selectedProductType(): string {
    return this.searchBy ? PRODUCT_ITEM_TYPES.vin : PRODUCT_ITEM_TYPES.techType;
  }

  get inputSearchPlaceHolder(): string {
    return 'Enter one or more comma separated ' + (this.searchBy ? 'VINs' : 'tech types');
  }

  get isPCMXOrPCMRDevice(): boolean {
    return this.configuration?.deviceType === DEVICE_TYPES.PCMX || this.configuration?.deviceType === DEVICE_TYPES.PCMR;
  }

  get isPCMDevice(): boolean {
    return this.configuration?.deviceType === DEVICE_TYPES.PCM || this.configuration?.deviceType === DEVICE_TYPES.PCMF;
  }

  ngOnInit() {
    this.configuration = this.data.configuration;
    this.getLastRevision();
    if (!this.isPCMXOrPCMRDevice) this.getFaultsFilterValues();

    if (this.configuration) {
      this.generalInformationForm.patchValue(this.configuration);

      if (this.generalInformationForm.getRawValue().assignmentEntitiesCount) {
        this.getAssignmentEntities();
      }

      this.initialGeneralInformationForm = this.generalInformationForm.getRawValue();
      this.isVisibleUniversalMessageForAssignmentEntities = this.data.configuration.isUniversal!;
      this.activeRevision = this.getActiveRevision()!;
    }

    this.shareDataService
      .getErrorStatusObservable()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(errorStatus => {
        this.isLoading = !errorStatus;
        this.generalInformationForm.setErrors(null);
        this.cd.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public handleClose(): void {
    const generalInfoChanged = !isEqual(this.generalInformationForm.getRawValue(), this.initialGeneralInformationForm);

    if (generalInfoChanged || this.assignmentEntitiesChanged() || this.profilesChanged) {
      const confirmRef = this.dialog.open(RouterLeaveConfirmDialogComponent, {
        width: CnhDialogSize.S,
        data: {
          header: 'Cancel to Configurations',
          message:
            '<b>You are about to return to the list of configurations.</b><br/><br/>If you continue, all previous selections will be erased.'
        }
      });

      confirmRef.closed.subscribe(res => {
        if (res) {
          this.closeDialog();
        }
      });
    } else {
      this.closeDialog();
    }
  }

  private getFaultsFilterValues(): void {
    this.profilesService
      .getFaultCatalogs()
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(data => {
        this.faultCatalogList = data;
        this.cd.detectChanges();
      });
  }

  public editProfile(): void {
    const formsInvalid = !this.generalInformationForm.valid || !this.profilesForm.valid;

    if (formsInvalid) return;

    this.onSaveChangesClick();
  }

  private onSaveChangesClick(): void {
    const currentValues = this.generalInformationForm.getRawValue();
    const initialValues = this.initialGeneralInformationForm;

    const minSWVersionChanged =
      currentValues.minSoftwareVersion !== initialValues.minSoftwareVersion && !!this.activeRevision;

    const { addedAssignmentEntities, assignmentEntities, removalAssignmentEntities } =
      this.getChangedAssignmentEntities();

    const generalInfoChanged = !isEqual(currentValues, initialValues);

    if (generalInfoChanged || this.assignmentEntitiesChanged()) {
      const configurationBody: ConfigurationBody = {
        ...(currentValues.name !== initialValues.name ? { name: currentValues.name } : {}),
        ...(this.assignmentEntitiesChanged() ? { deviceType: currentValues.deviceType } : {}),
        ...(this.isPCMXOrPCMRDevice || currentValues.faultCatalog === initialValues.faultCatalog
          ? {}
          : { faultCatalog: currentValues.faultCatalog || '' }),
        ...(currentValues.description !== initialValues.description
          ? { description: currentValues.description || '' }
          : {}),
        ...(removalAssignmentEntities.length > 0 ? { removalAssignmentEntities } : {}),
        ...(assignmentEntities.length > 0 ? { assignmentEntities } : {}),
        ...(addedAssignmentEntities.length > 0 ? { addedAssignmentEntities } : {}),
        ...(currentValues.minSoftwareVersion !== initialValues.minSoftwareVersion
          ? { minSoftwareVersion: currentValues.minSoftwareVersion }
          : {}),
        ...(minSWVersionChanged ? { isConfigUpdate: true } : !!this.activeRevision ? { isConfigUpdate: false } : {}),
        ...(currentValues.isUniversal !== initialValues.isUniversal ? { isDefault: currentValues.isUniversal } : {})
        //domain: DomainType.ag
      };
      this.saving = true;
      this.profilesService
        .updateConfiguration(this.generalInformationForm.getRawValue().id, configurationBody)
        .subscribe(
          () => {
            if ((!!this.activeRevision && this.assignmentEntitiesChanged()) || minSWVersionChanged) {
              this.profilesService
                .activateArtifacts({
                  configurationId: this.configuration.id,
                  version: this.activeRevision!.version,
                  artifactTypes: this.getArtifactTypesList(),
                  ...(minSWVersionChanged
                    ? { isConfigUpdate: true }
                    : !!this.activeRevision
                    ? { isConfigUpdate: false }
                    : {}),
                  ...(removalAssignmentEntities.length > 0 ? { removalAssignmentEntities } : {}),
                  ...(assignmentEntities.length > 0 || addedAssignmentEntities.length > 0
                    ? { assignmentEntities: [...assignmentEntities, ...addedAssignmentEntities] }
                    : {})
                })
                .subscribe(
                  () => {
                    this.saving = false;
                    this.processSelectProfile();
                  },
                  () => {
                    this.saving = false;
                  }
                );
            } else {
              this.processSelectProfile();
            }

            this.initialAssignmentEntitiesForm = JSON.parse(JSON.stringify(this.assignmentEntitiesForm.getRawValue()));
            this.saving = false;
            this.saveChangesNotification();
          },
          () => {
            this.saving = false;
            this.cd.detectChanges();
          }
        );
    } else {
      this.saving = false;
      this.cd.detectChanges();
      this.processSelectProfile();
      this.closeDialog(this.configuration);
    }
  }

  private getArtifactTypesList(): string[] {
    let artifactTypes: string[] = [];
    if (this.isPCMXOrPCMRDevice) {
      artifactTypes.push(
        ...DEVICE_PROFILE_MAP[this.configuration.deviceType][0].profileTypesForActivationCall!.filter(type =>
          this.featureToggle.toggleOff(FEATURE_TYPE.PROFILETYPES, type)
        )
      );

      let isDutyProfile = this.activeRevision!.artifacts.some(
        (artifact: Artifact) => artifact.type === PROFILES_TYPES.duty
      );

      if (isDutyProfile) {
        artifactTypes.push(PROFILES_TYPES.duty);
      }

      if (this.configuration.deviceType === DEVICE_TYPES.PCMX) {
        artifactTypes.push(PROFILES_TYPES.gateway);
      }
    } else {
      artifactTypes = this.initialProfilesForm.map(value => value.toUpperCase());

      // Check for "MH" profile in artifacts of the first revisi
      if (this.data.configuration.revisions?.[0]?.artifacts) {
        let hasMHProfile = this.data.configuration.revisions[0].artifacts.some(
          (artifact: Artifact) => artifact.type === 'MH'
        );
        if (hasMHProfile) {
          artifactTypes.push('MH');
        }
        if (this.isPCMDevice) {
          artifactTypes.push('GATEWAY_LOSSLESS', 'GATEWAY_CLOCK');
        }
      }
    }
    return artifactTypes;
  }

  private redirectOnEdit(versionId: string, profileType: string): void {
    if (this.profilesChanged) {
      this.router.navigate([
        `/configurations/edit`,
        this.configuration.id,
        'version',
        versionId,
        profileType,
        '',
        false
      ]);
    }
  }

  public closeUniversalMessageForAssignmentEntities(): void {
    this.isVisibleUniversalMessageForAssignmentEntities = false;
  }

  public proceed(): void {
    this.validateForm();

    if (this.steps.selectedIndex === 1) {
      this.validateItemsOnProceed();
    } else if (this.generalInformationForm.valid) {
      this.steps.next();
    }
  }

  private getLastRevision(): void {
    this.lastRevision = this.configuration.revisions![0]; //data;

    const artifactsTypes = this.lastRevision?.artifacts.map(artifact => artifact.type);
    const profiles = getProfileBasedOnDeviceType(this.configuration.deviceType);

    if (artifactsTypes?.length === 0 || !artifactsTypes) {
      this.profilesForm.patchValue({ profiles: profiles });
    } else {
      this.profilesForm.patchValue({
        profiles: profiles.map((item: ProfileSelection) => {
          return {
            ...item,
            disabled: this.isProfileDisable(artifactsTypes, item),
            inactive: this.isProfileDisable(artifactsTypes, item),
            selected: artifactsTypes?.some(artifact => item.profileTypes?.includes(artifact))
          };
        })
      });
    }
    this.initialProfilesForm = profiles
      .filter((profile: ProfileSelection) => profile.profileTypes?.some(artifact => artifactsTypes?.includes(artifact)))
      .map((profileType: ProfileSelection) => profileType.value);
  }

  private isProfileDisable(artifactsTypes: string[], item: ProfileSelection): boolean {
    let activeRevision = this.configuration.revisions?.find(revision =>
      revision.artifacts.some(
        artifact => [REVISION_STATUS.active].includes(artifact.status) && item.profileTypes?.includes(artifact.type)
      )
    );

    if (item.dependsOn) {
      if (
        (artifactsTypes?.some(artifact => item.profileTypes?.includes(artifact)) && !!activeRevision) ||
        item.disabled
      ) {
        return true;
      } else {
        return !artifactsTypes?.some(artifact => item.dependsOn?.includes(artifact) && !activeRevision);
      }
    }
    return (
      (artifactsTypes?.some(artifact => item.profileTypes?.includes(artifact)) && !!activeRevision) || item.disabled
    );
  }

  private closeDialog(data?: Configuration): void {
    this.dialogRef.close(data);
  }
  public validateDuplicateName(): void {
    const nameControl = this.generalInformationForm.controls['name'];
    if (nameControl.status === 'VALID' && this.initialGeneralInformationForm.name !== nameControl.value) {
      this.generalInformationForm.setErrors({ loadingError: true });
      this.isLoading = true;
      this.profilesService.getDuplicateConfigName(nameControl.value).subscribe(data => {
        if (data.isConfigNameDuplicate) {
          nameControl.setErrors({ ...nameControl.errors!, duplicateName: true });
        }
        this.generalInformationForm.setErrors(null);
        this.isLoading = false;
        this.cd.detectChanges();
      });
    }
  }

  public validateForm(): void {
    Object.entries(this.generalInformationForm.controls).forEach(([, control]) => {
      control.markAsTouched();
      control.markAsDirty();
    });
  }

  public validateItemsOnProceed(): void {
    if (this.isConflictCheckRequired && this.isPCMXOrPCMRDevice) {
      const selectedProductItems: string[] = this.assignmentEntitiesForm.value.assignmentEntities.map(
        (item: ProductType) => item.name
      );
      const conflictType =
        this.selectedProductType === PRODUCT_ITEM_TYPES.techType ? PRODUCT_ITEM_TYPES.vin : PRODUCT_ITEM_TYPES.techType;
      this.profilesService
        .getSearchedProductItemsConflicts(
          selectedProductItems,
          this.selectedProductType,
          this.configuration.deviceType,
          conflictType,
          [this.configuration.id]
        )
        .pipe(takeUntil(this.unsubscribeAll))
        .subscribe((data: any) => {
          if (data.items.length > 0) {
            const confirmRef = this.dialog.open(ProductItemErrorDialogComponent, {
              width: CnhDialogSize.M,
              data: {
                productType: this.selectedProductType,
                data: { conflictErrorList: data.items }
              }
            });
            confirmRef.closed.subscribe(x => {
              if (x) {
                this.isConflictCheckRequired = false;
                this.steps.next();
              }
            });
          } else {
            this.isConflictCheckRequired = false;
            this.steps.next();
          }
        });
    } else {
      this.isConflictCheckRequired = false;
      this.steps.next();
    }
  }

  public onChangeStep({ selectedStep }: StepperSelectionEvent): void {
    const queryParams = toKebabCase(selectedStep.label);
    if (queryParams === 'select-profiles' && this.steps.selectedIndex === 1 && this.isConflictCheckRequired) {
      this.validateItemsOnProceed();
    }
  }

  public processSelectProfile(): void {
    const selectedProfiles = this.profilesForm.value.profiles.filter((profile: ProfileSelection) => profile.selected);
    if (this.profilesChanged) {
      const deselectedProfiles = this.initialProfilesForm.filter(
        (profile: string) => !selectedProfiles.map((item: ProfileSelection) => item.value).includes(profile)
      );
      const addedProfiles = selectedProfiles.filter(
        (profile: ProfileSelection) => !this.initialProfilesForm.includes(profile.value)
      );

      if (deselectedProfiles.length > 0) {
        this.removeArtifact(deselectedProfiles, selectedProfiles);
      }

      if (addedProfiles.length > 0) {
        this.addArtifact(addedProfiles);
      }
      this.initialProfilesForm = this.profilesForm.value.profiles;
    }
  }

  private removeArtifact(deselectedProfiles: string[], selectedProfiles: ProfileSelection[]): void {
    this.saving = true;
    this.profilesService
      .deleteArtifact(
        this.generalInformationForm.value.id,
        this.configuration.revisions![0].version,
        deselectedProfiles[0].toUpperCase()
      )
      .subscribe(
        () => {
          this.saving = false;
        },
        () => {
          const previousSelectedProfileState = [...selectedProfiles, ...deselectedProfiles];
          this.profilesForm.patchValue({ profiles: previousSelectedProfileState });
          this.initialProfilesForm = this.profilesForm.value.profiles;
          this.saving = false;
          this.cd.detectChanges();
        }
      );
  }

  private addArtifact(addedProfiles: ProfileSelection[]): void {
    let blankArtifactsToBeGenerated = addedProfiles
      .map((profile: ProfileSelection) => profile.profileTypesForActivationCall!)
      .flat()
      .filter((artifact: string) => artifact !== PROFILES_TYPES.mh);

    if (
      this.generalInformationForm.getRawValue().deviceType === DEVICE_TYPES.PCMX &&
      addedProfiles.map((profile: ProfileSelection) => profile.type).includes(PROFILES_TYPES.telemetry)
    ) {
      blankArtifactsToBeGenerated = [...blankArtifactsToBeGenerated, PROFILES_TYPES.gateway];
    }

    const artifactRequest: BlankArtifactRequest = {
      configurationId: this.generalInformationForm.value.id,
      version: this.configuration.revisions!.length > 0 ? this.configuration.revisions![0].version : 1,
      artifactTypes: blankArtifactsToBeGenerated
    };
    this.saving = true;
    this.profilesService.generateEmptyArtifacts(artifactRequest).subscribe(resp => {
      this.saving = false;
      let profileType = addedProfiles.length === 1 && addedProfiles[0].value === 'can' ? 'can' : 'all';
      this.redirectOnEdit(resp.version, profileType);
    });
  }

  private saveChangesNotification(): void {
    const message = {
      summary: 'Changes have been saved!',
      detail: `Changes for ${this.generalInformationForm.value.name} configuration have been saved successfully.`
    };

    this.messageService.add({
      key: 'update-profile-msg',
      severity: 'success',
      life: getMessageDisplayTime(`${message.summary} ${message.detail}`),
      ...message
    });

    this.closeDialog(this.configuration);
  }

  private getActiveRevision(): Revision | undefined {
    return this.configuration.revisions!.find((revision: Revision) =>
      revision.artifacts.some((artifact: Artifact) => [REVISION_STATUS.active].includes(artifact.status))
    );
  }

  public conflictPopupAccepted($event: boolean): void {
    this.isConflictCheckRequired = $event;
  }

  public searchByChange($event: boolean): void {
    this.searchBy = $event;
  }

  private getChangedAssignmentEntities() {
    const initialEntities = this.initialAssignmentEntitiesForm.assignmentEntities || [];
    const currentEntities = this.assignmentEntitiesForm.value.assignmentEntities || [];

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

  public getAssignmentEntities(): void {
    let assignmentEntities: ProductType[] = [];
    // const paginationParams: PaginationParams = {
    //   skip: 0, // Start index
    //   take: 100000 // Number of items to fetch in one req
    // };
    this.saving = true;
    this.profilesService
      .getAssignmentEntities(this.configuration.id)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(
        data => {
          this.assignmentEntitiesForm.patchValue({
            assignmentEntities: data.assignmentEntities
          });

          this.initialAssignmentEntitiesForm = JSON.parse(JSON.stringify(this.assignmentEntitiesForm.value));
          this.searchBy = assignmentEntities.some(entity => entity.type === PRODUCT_ITEM_TYPES.vin);
          this.saving = false;
          this.cd.detectChanges();
        },
        () => {
          this.saving = false;
          this.cd.detectChanges();
        }
      );
  }
}
