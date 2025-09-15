import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PARAMETERS_SUBTABS, PARAMETERS_TYPES } from '@constants/general.constants';
import { ParametersTabs } from '@interfaces/tabs.interface';
import { MessageService } from 'primeng/api';
import { SharedDataService } from '../../../shared/services/shared-data/shared-data.service';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { ParametersImportComponent } from '../can/parameters/import/parameters-import.component';
import { PERMISSIONS } from '@constants/permissions';
import { getMessageDisplayTime } from '../../../utils/utils';

@Component({
  selector: 'cpm-signal-params-page',
  templateUrl: './signal-params.page.html',
  styleUrls: ['../can/can-params.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SignalParamsPage implements OnInit {
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService,
    private shareDataService: SharedDataService,
    private cnhDialog: CnhDialog
  ) {}

  public tabs: ParametersTabs[] = PARAMETERS_SUBTABS;
  public activeTab!: ParametersTabs;
  public displayImport: boolean = false;
  public permissions = PERMISSIONS;
  private searchedValue: string = '';

  get searchValue(): string {
    return this.searchedValue;
  }

  set searchValue(value: string) {
    this.shareDataService.setData(value);
    this.searchedValue = value;
  }

  ngOnInit(): void {
    this.setActiveTab();
    const templateName = this.route.snapshot?.queryParamMap.get('name');
    if (templateName) {
      const message = `New Template ${templateName} has been created!`;

      this.messageService.add({
        severity: 'success',
        life: getMessageDisplayTime(message),
        summary: message
      });
    }
  }

  public onChange({ value }: { value: ParametersTabs }): void {
    this.searchedValue = '';
    this.router.navigate([`./${value.path}`], { relativeTo: this.route });
  }

  public createTemplate(): void {
    this.router.navigate(['/parameters/signal/templates/create']);
  }

  public createParameter(): void {
    this.router.navigate(['/parameters/signal/list/create']);
  }

  private setActiveTab(): void {
    this.activeTab = this.tabs.find(item => this.router.url.includes(item.path)) || PARAMETERS_SUBTABS[0];
  }

  public importData(): void {
    this.cnhDialog.open(ParametersImportComponent, {
      width: CnhDialogSize.L,
      data: {
        parameterType: PARAMETERS_TYPES.signal
      }
    });
  }
}
