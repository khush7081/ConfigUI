import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { GridOptions, ICellRendererParams } from 'ag-grid-community';
import { DialogRef } from '@cnh/design-system';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { LinkButtonCellRendererComponent } from '../../ag-grid/components/cell-renderer/link-button-cell-renderer/link-button-cell-renderer.component';
import { NUMERIC_COLUMN_FILTER_OPTIONS } from '@constants/filters.constants';
import { DEVICE_TYPES } from '@constants/profiles.constants';
import { TextWrapCellRendererComponent } from '../../ag-grid/components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';

@Component({
  selector: 'cpm-review-metrics-dialog',
  templateUrl: './review-metrics-dialog.component.html',
  styleUrls: ['./review-metrics-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReviewMetricsDialogComponent {
  public gridConfig: GridOptions = {
    rowModelType: 'clientSide',
    columnDefs: [
      {
        headerName: 'Metric ID',
        field: 'name',
        minWidth: 200,
        cellRenderer: TextWrapCellRendererComponent,
        hide: this.data.deviceType === DEVICE_TYPES.PCMX
      },
      {
        headerName: 'Metric Name',
        field: 'Name',
        minWidth: 235,
        cellRenderer: LinkButtonCellRendererComponent,
        cellRendererParams: (rowParams: ICellRendererParams) => ({
          command: () => this.goToMetric(rowParams.data),
          tooltip: {
            text: 'View in parameters list'
          },
          label: this.data.deviceType === DEVICE_TYPES.PCMX ? rowParams.data.Name : rowParams.data.Extra?.metricName
        })
      },
      {
        headerName: 'Function',
        field: 'Function',
        minWidth: 100,
        maxWidth: 150,
        valueGetter: params => {
          return this.data.deviceType === DEVICE_TYPES.PCMX ? params.data.Function : params.data.function;
        }
      },
      {
        headerName: 'Priority',
        field: 'Priority',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 100,
        maxWidth: 140
      },
      {
        headerName: 'Window (sec)',
        field: 'Window',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        valueGetter: params =>
          this.data.deviceType === DEVICE_TYPES.PCMX ? params.data.Window / 1000 : params.data.window / 1000,
        filter: 'agNumberColumnFilter',
        filterParams: {
          filterOptions: NUMERIC_COLUMN_FILTER_OPTIONS
        },
        minWidth: 100,
        maxWidth: 180
      },
      {
        headerName: 'Family Code',
        field: 'Resource',
        minWidth: 130,
        valueGetter: params => {
          return this.data.deviceType === DEVICE_TYPES.PCMX ? params.data.Resource : params.data.resource;
        }
      },
      {
        headerName: 'Parameter Group',
        field: 'Extra.Category',
        minWidth: 150
      }
    ]
  };

  constructor(@Inject(DIALOG_DATA) public data: { rowData: any; deviceType: string }, private dialogRef: DialogRef) {}

  private goToMetric(rowData: any): void {
    this.dialogRef.close(rowData);
  }
}
