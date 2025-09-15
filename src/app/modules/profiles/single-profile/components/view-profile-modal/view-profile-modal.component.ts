import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { STEPPER_GLOBAL_OPTIONS } from '@cnh/design-system/kit/components/steps';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Configuration, ProfileSelection } from '../../../services/profiles.model';
import { ProfilesService } from '../../../services/profiles.service';
import { DEVICE_TYPES, DEVICE_TYPE_DETAILS } from '@constants/profiles.constants';
import { getProfileBasedOnDeviceType } from '../../../profiles-utils/profiles-utils';
import { CnhIconName } from '@cnh/design-system/icons';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ASSIGNMENT_ACTION_MODE, PRODUCT_ITEM_TYPES } from '@constants/general.constants';
import { ProductType } from '@interfaces/general.interface';

@Component({
  selector: 'cpm-view-profile-modal',
  templateUrl: './view-profile-modal.component.html',
  styleUrls: ['./view-profile-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: STEPPER_GLOBAL_OPTIONS,
      useValue: { displayDefaultIndicatorType: false }
    }
  ]
})
export class ViewProfileModalComponent implements OnInit {
  public loading: boolean = false;
  public action: string = ASSIGNMENT_ACTION_MODE.view;
  public artifactsTypes: string[] = [];
  private unsubscribeAll: Subject<void> = new Subject();
  public profileSelection: ProfileSelection[] = [];
  public searchBy: boolean = false;

  public generalInformationForm: UntypedFormGroup = new UntypedFormGroup({
    deviceType: new UntypedFormControl({
      value: ''
    })
  });

  get inputSearchPlaceHolder(): string {
    return 'Enter one or more comma separated ' + (this.searchBy ? 'VINs' : 'tech types');
  }

  get profile(): Configuration {
    return this.data.profile;
  }

  get isPCMXOrPCMRDevice(): boolean {
    return (
      this.generalInformationForm.value.deviceType === DEVICE_TYPES.PCMX ||
      this.generalInformationForm.value.deviceType === DEVICE_TYPES.PCMR
    );
  }

  public assignmentEntitiesForm: UntypedFormGroup = new UntypedFormGroup({
    assignmentEntities: new UntypedFormControl([], [])
  });

  constructor(
    @Inject(DIALOG_DATA) public data: { profile: Configuration },
    private profilesService: ProfilesService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.profileSelection = getProfileBasedOnDeviceType(this.data.profile.deviceType);

    if (this.data.profile.assignmentEntitiesCount) {
      this.getAssignmentEntities();
    }

    this.generalInformationForm.patchValue(this.data.profile);
    this.getLastRevision();
  }

  private getLastRevision(): void {
    this.profilesService
      .getConfigurationRevisions(this.data.profile.id, 0, 1)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(revision => {
        this.artifactsTypes = revision?.items[0]?.artifacts.map(artifact => artifact.type);
        this.data.profile.profiles = this.profileSelection.map((profile: ProfileSelection) => profile.label);
      });
  }

  public getProfileIcon(profileName: string): CnhIconName {
    const profile = this.profileSelection.find((x: ProfileSelection) => x.label === profileName)!;
    return profile?.icon!;
  }

  public isProfileChecked(profileName: string): boolean {
    if (this.profile.deviceType === DEVICE_TYPES.PCMR && profileName === 'Telemetry') {
      return true;
    }
    return (
      this.artifactsTypes?.includes(profileName.toUpperCase()) ||
      this.artifactsTypes?.includes(profileName.split(' ')[0].toUpperCase())
    );
  }

  get deviceType(): string {
    return DEVICE_TYPE_DETAILS.find(x => x.value === this.profile.deviceType)!?.label;
  }

  public getAssignmentEntities(): void {
    // const paginationParams: PaginationParams = {
    //   skip: 0, // Start index
    //   take: 100000 // Number of items to fetch in one req
    // };
    this.loading = true;
    this.profilesService
      .getAssignmentEntities(this.data.profile.id)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(
        data => {
          this.assignmentEntitiesForm.patchValue({
            assignmentEntities: data.assignmentEntities
          });
          this.searchBy = data.assignmentEntities.some((entity: ProductType) => entity.type === PRODUCT_ITEM_TYPES.vin);
          this.loading = false;
          this.cd.detectChanges();
        },
        () => {
          this.loading = false;
          this.cd.detectChanges();
        }
      );
  }
}
