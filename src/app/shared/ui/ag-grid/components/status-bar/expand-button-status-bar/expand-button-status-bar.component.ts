import { ChangeDetectorRef, Component } from '@angular/core';
import { IStatusPanelAngularComp } from 'ag-grid-angular';
import { StatusBarExpandButton, StatusBarExpandButtonParams } from '@interfaces/status-bar.interface';

@Component({
  selector: 'cpm-expand-button-status-bar',
  templateUrl: './expand-button-status-bar.component.html',
  styleUrls: ['./expand-button-status-bar.component.scss']
})
export class ExpandButtonStatusBarComponent implements IStatusPanelAngularComp {
  constructor(private cd: ChangeDetectorRef) {}

  public isStatusBarVisible: boolean = true;
  public showMoreButton!: StatusBarExpandButton;
  public showLessButton!: StatusBarExpandButton;
  public isShowMoreBtnVisible: boolean = true;
  private params!: StatusBarExpandButtonParams;

  agInit(params: StatusBarExpandButtonParams): void {
    this.params = params;
    this.showMoreButton = params.showMoreButton;
    this.showLessButton = params.showLessButton;
  }

  public showMore(event: Event): void {
    if (this.showMoreButton.command) {
      this.showMoreButton.command({
        event,
        params: this.params
      });
      this.isShowMoreBtnVisible = false;
    }
  }
  public showLess(event: Event): void {
    if (this.showLessButton.command) {
      this.showLessButton.command({
        event,
        params: this.params
      });
    }
    this.isShowMoreBtnVisible = true;
  }

  public hide(): void {
    this.isStatusBarVisible = false;
    this.cd.detectChanges();
  }
}
