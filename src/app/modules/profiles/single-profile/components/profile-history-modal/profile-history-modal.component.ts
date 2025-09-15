import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { DIALOG_DATA } from '@cnh/design-system';
import { ProfilesService } from '../../../services/profiles.service';
import { GridOptions } from 'ag-grid-community';
import { DEFAULT_GRID_SETTINGS } from '@constants/grid.constants';
import { DateCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/date-cell-renderer/date-cell-renderer.component';
import { EmailCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/email-cell-renderer/email-cell-renderer.component';
import { CONFIGURATION_CHANGE_FIELD, CONFIGURATION_EVENT_TYPE } from '@constants/profiles.constants';
import { TextWrapCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';

@Component({
  selector: 'cpm-profile-history-modal',
  templateUrl: './profile-history-modal.component.html',
  styleUrls: ['./profile-history-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileHistoryModalComponent {
  constructor(@Inject(DIALOG_DATA) public data: { profile: any }, public profilesService: ProfilesService) {}

  public readonly gridConfig: GridOptions = {
    defaultColDef: {
      ...DEFAULT_GRID_SETTINGS.defaultColDef,
      cellStyle: { lineHeight: '52px' },
      suppressSizeToFit: true,
      sortable: false,
      menuTabs: []
    },
    masterDetail: true,
    detailRowAutoHeight: true,
    headerHeight: 48,
    rowHeight: 56,
    rowModelType: 'serverSide',
    columnDefs: [
      {
        headerName: 'Changed Date',
        field: 'changeUpdatedAt',
        cellRenderer: DateCellRendererComponent,
        width: 150
      },
      {
        headerName: 'Changed By',
        field: 'changedBy',
        cellRenderer: EmailCellRendererComponent,
        width: 200
      },
      {
        headerName: 'Event Type',
        field: 'changeType',
        valueFormatter: ({ value }) => CONFIGURATION_EVENT_TYPE[value as keyof typeof CONFIGURATION_EVENT_TYPE],
        width: 130
      },
      {
        headerName: 'Field Changed',
        headerClass: 'ag-header-text-wrap',
        field: 'field',
        valueFormatter: ({ value }) => {
          if (value.includes(';')) {
            const values = value
              .split(';')
              .map((val: string) => CONFIGURATION_CHANGE_FIELD[val.trim() as keyof typeof CONFIGURATION_CHANGE_FIELD]);
            return values.join('\n');
          }
          return CONFIGURATION_CHANGE_FIELD[value.trim() as keyof typeof CONFIGURATION_CHANGE_FIELD];
        },
        cellStyle: () => {
          return {
            display: 'flex',
            alignItems: 'center',
            'white-space': 'pre-wrap',
            lineHeight: 'normal'
          };
        },
        minWidth: 180
      },
      {
        headerName: 'Change to Field',
        headerClass: 'ag-header-text-wrap',
        field: 'change',
        cellRenderer: TextWrapCellRendererComponent,
        valueFormatter: ({ value }) => value.replace(/([;])/g, '\n'),
        cellStyle: () => {
          return {
            display: 'flex',
            alignItems: 'center',
            'white-space': 'pre-wrap',
            lineHeight: 'normal'
          };
        },
        minWidth: 250
      }
    ]
  };
}
