import { Component } from '@angular/core';
import { IDateAngularComp } from 'ag-grid-angular';
import { IDateParams } from 'ag-grid-community';
@Component({
  selector: 'cpm-date-filter',
  templateUrl: './date-filter.component.html',
  styleUrls: ['./date-filter.component.scss']
})
export class DateFilterComponent implements IDateAngularComp {
  private params!: IDateParams;
  private _date!: Date | null;

  get date(): Date | null {
    return this._date;
  }

  set date(value: Date | null) {
    this._date = value;
    this.params.onDateChanged();
  }

  agInit(params: IDateParams): void {
    this.params = params;
  }

  getDate(): Date | null {
    return this._date;
  }

  setDate(date: Date | null): void {
    this._date = date || null;
  }
}
