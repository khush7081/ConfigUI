import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  InjectionToken,
  Injector,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { CnhStepsComponent } from '@cnh/design-system/kit/components/steps';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Artifact, ProfileSelection } from '../../../services/profiles.model';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { DEVICE_TYPES, SHARED_DATA_EVENTS } from '@constants/profiles.constants';
export const token = new InjectionToken<any>('');

@Component({
  selector: 'cpm-setup-profile',
  templateUrl: './setup-profile.component.html'
})
export class SetupProfileComponent implements OnInit, OnDestroy {
  @ViewChild('profilesStepper') profilesStepper!: CnhStepsComponent;
  @Input() form!: UntypedFormGroup;
  @Input() generalInfoForm!: UntypedFormGroup;
  @Input() canArtifactStatus!: string;
  @Input() readonlyMode: boolean = false;
  @Output() profileStepperChanged = new EventEmitter<number>();
  @Input() flow!: string;
  @Input() artifacts!: Artifact[];
  public formInjector!: Injector;
  private unsubscribeAll: Subject<void> = new Subject();

  get selectedProfiles(): ProfileSelection[] {
    return this.form.value.profiles.filter((profile: ProfileSelection) => profile.selected);
  }

  get isPCMXOrPCMRDevice(): boolean {
    return (
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMX ||
      this.generalInfoForm.getRawValue().deviceType === DEVICE_TYPES.PCMR
    );
  }

  constructor(
    private cd: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute,
    private sharedDataService: SharedDataService,
    private injector: Injector
  ) {}

  @Input() set isLoading(value: boolean) {
    if (!value) {
      this.createInjector();
      this.setQueryParams();
    }
  }

  ngOnInit(): void {
    this.createInjector();
    this.observeQueryParams();
  }

  public back(): void {
    this.profilesStepper.previous();
  }

  public proceed(): void {
    this.profilesStepper?.next();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public createInjector(): void {
    this.formInjector = Injector.create({
      providers: [
        {
          provide: token,
          useValue: {
            form: this.form,
            generalInfoForm: this.generalInfoForm,
            readonlyMode: this.readonlyMode,
            canArtifactStatus: this.canArtifactStatus,
            flow: this.flow,
            artifacts: this.artifacts
          }
        }
      ],
      parent: this.injector
    });
    this.cd.detectChanges();
  }

  public onSelectionChange({ selectedIndex }: StepperSelectionEvent): void {
    const { queryParams } = this.route.snapshot;
    const step: string = this.selectedProfiles.find((_, index) => index === selectedIndex)!.path;
    this.profileStepperChanged.emit(selectedIndex);

    if (selectedIndex === 0) {
      this.sharedDataService.setData(SHARED_DATA_EVENTS.RELOAD_CAN);
    }

    this.router.navigate([], {
      queryParams: { ...queryParams, step },
      relativeTo: this.route
    });
  }

  public setQueryParams(): void {
    const currentStep: ProfileSelection | undefined = this.selectedProfiles.find(
      ({ path }) => path === this.route.snapshot.queryParams.step
    );

    this.router.navigate([], {
      queryParams: {
        step: !this.route.snapshot.queryParams.step || !currentStep ? this.selectedProfiles[0].path : currentStep?.path
      },
      relativeTo: this.route
    });
  }

  public observeQueryParams(): void {
    this.route.queryParams.pipe(takeUntil(this.unsubscribeAll)).subscribe(({ step }) => {
      const stepIndex: number = this.selectedProfiles.findIndex(({ path }) => path === step);

      if (this.profilesStepper && stepIndex !== -1) {
        this.profilesStepper.selectedIndex = stepIndex;
      }
    });
  }
}
