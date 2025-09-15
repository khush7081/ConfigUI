import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PARAMETERS_TABS } from '@constants/general.constants';
import { ParametersTabs, TabsEvent } from '@interfaces/tabs.interface';
import { SharedDataService } from '../../shared/services/shared-data/shared-data.service';
import { SignalVisibilityService } from './services/signal-visibility.service';

@Component({
  selector: 'cpm-parameters-page',
  templateUrl: './parameters.page.html',
  styleUrls: ['./parameters.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ParametersPage implements OnInit {
  constructor(
    private router: Router,
    private sharedDataService: SharedDataService,
    private signalVisibilityService: SignalVisibilityService,
    private cd: ChangeDetectorRef
  ) {}

  public tabs: ParametersTabs[] = PARAMETERS_TABS;
  public activeTabIndex: number = 0;
  private _searchValue: string = '';
  get searchValue(): string {
    return this._searchValue;
  }

  set searchValue(value: string) {
    this.sharedDataService.setData(value);
    this._searchValue = value;
  }

  ngOnInit(): void {
    this.setActiveTab();
  }

  public onChange(e: TabsEvent): void {
    this.searchValue = '';
    const activePath: string = this.tabs.find((item, index) => index === e.index)!.path;
    this.router.navigate([`/parameters/${activePath}`]);
  }

  private setActiveTab(): void {
    this.activeTabIndex = this.tabs.findIndex(item => this.router.url.includes(item.path));
  }
}
