import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ParametersService } from '../../services/parameters.service';
import { Parameter } from '../../services/parameters.models';
import { CAN_PARAMETER_BREADCRUMBS, SIGNAL_PARAMETER_BREADCRUMBS } from '@constants/breadcrumbs.constants';
import { PARAMETERS_TYPES } from '@constants/general.constants';

@Component({
  selector: 'cpm-view-parameter',
  templateUrl: './view-parameter.component.html',
  styleUrls: ['./view-parameter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewParameterComponent implements OnInit, OnDestroy {
  public parameter: Parameter | null = null;
  private parameterSubscription: Subscription | undefined;
  public breadcrumbs: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private parametersService: ParametersService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const { id } = this.route.snapshot.params;
    this.parameterSubscription = this.parametersService.getParameterTemplateById(id).subscribe((data: Parameter) => {
      this.parameter = data;
      this.breadcrumbs =
        this.parameter?.parameterType === PARAMETERS_TYPES.can
          ? CAN_PARAMETER_BREADCRUMBS
          : SIGNAL_PARAMETER_BREADCRUMBS;
      this.cd.detectChanges();
    });
  }

  public onCancel(): void {
    this.router.navigate([`/parameters/${this.parameter?.parameterType?.toLowerCase()}`]);
  }

  ngOnDestroy(): void {
    if (this.parameterSubscription) {
      this.parameterSubscription.unsubscribe();
    }
  }
}
