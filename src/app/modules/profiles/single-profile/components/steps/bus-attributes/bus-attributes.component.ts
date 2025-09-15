import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { GridOptions, RowNode, VirtualRowRemovedEvent } from 'ag-grid-community';
import { IconActionsCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { BusAttributesGridRowData } from '@interfaces/grid.interface';
import { CanLine } from '../../../../services/profiles.model';
import { ButtonStatusBarComponent } from '../../../../../../shared/ui/ag-grid/components/status-bar/button-status-bar/button-status-bar.component';
import { StatusBarButtonParams, StatusBarEvent } from '@interfaces/status-bar.interface';
import { DropdownCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/dropdown-cell-renderer/dropdown-cell-renderer.component';
import { InputCellRendererComponent } from '../../../../../../shared/ui/ag-grid/components/cell-renderer/input-cell-renderer/input-cell-renderer.component';

@Component({
  selector: 'cpm-bus-attributes',
  templateUrl: './bus-attributes.component.html',
  styleUrls: ['./bus-attributes.component.scss']
})
export class BusAttributesComponent implements OnInit {
  public gridConfig!: GridOptions;
  @Input() form!: UntypedFormGroup;
  @Input() readonlyMode!: boolean;
  public busAttributesData: Array<BusAttributesGridRowData[]> = [[{ key: '', value: '', dataType: '' }]];

  ngOnInit(): void {
    this.initGridConfig();
    this.setInitialGridData();
  }

  public addNewCan(): void {
    this.busAttributesData.push([{ key: '', value: '', dataType: '' }]);
  }

  public updateFormValue(params: IconActionsCellRendererParams | VirtualRowRemovedEvent, gridIndex: number): void {
    let lines: CanLine[] = [...this.form.value.lines];
    const line: CanLine = {};
    let canLineIndex: number = this.form.value.lines.findIndex((item: CanLine) => item.id === gridIndex);
    const rowData: BusAttributesGridRowData[] = [];

    params.api.forEachNode((node: RowNode) => rowData.push(node.data));

    if (!rowData.length || (rowData.length === 1 && rowData[0].key === 'id')) {
      lines = lines.filter((item: CanLine, idx: number) => idx !== canLineIndex);
      this.form.patchValue({ lines });
      return;
    }

    rowData.forEach((row: BusAttributesGridRowData) => {
      switch (row.dataType) {
        case 'number':
          line[row.key] = Number(row.value);
          break;
        case 'boolean':
          line[row.key] = String(row.value).toLowerCase() === 'true';
          break;
        case 'string':
          line[row.key] = String(row.value);
      }
    });

    line.id = gridIndex;

    if (canLineIndex === -1) {
      lines.push(line);
    } else {
      lines[canLineIndex] = line;
    }

    this.form.patchValue({ lines });
  }

  private setInitialGridData(): void {
    if (this.form.value.lines.length) {
      const maxCanId = Math.max(...this.form.value.lines.map((line: CanLine) => line.id));

      this.busAttributesData = Array(maxCanId).fill(undefined);

      this.form.value.lines.forEach((item: CanLine) => {
        this.busAttributesData[item.id as number] = Object.entries(item).map(([key, value]) => {
          return {
            key,
            value,
            dataType: typeof value
          };
        });
      });

      this.busAttributesData = this.busAttributesData.map((item: any) =>
        item ? item : this.readonlyMode ? [] : [{ key: '', value: '', dataType: '' }]
      );
    }
  }

  private initGridConfig(): void {
    this.gridConfig = {
      pagination: false,
      suppressCellFocus: this.readonlyMode,
      suppressNoRowsOverlay: true,
      suppressLoadingOverlay: true,
      suppressPaginationPanel: true,
      singleClickEdit: true,
      domLayout: 'autoHeight',
      rowClass: this.readonlyMode ? 'ag-row-readonly-mode' : '',
      stopEditingWhenCellsLoseFocus: true,
      isExternalFilterPresent: () => true,
      doesExternalFilterPass: (node: RowNode) => node.data.key !== 'id',
      rowModelType: 'clientSide',
      defaultColDef: {
        resizable: false,
        menuTabs: [],
        sortable: false,
        editable: !this.readonlyMode
      },
      columnDefs: [
        {
          headerName: 'Data Type',
          field: 'dataType',
          minWidth: 160,
          editable: false,
          cellClass: 'ag-cell-full-width',
          cellRenderer: DropdownCellRendererComponent,
          cellRendererParams: {
            dropdown: {
              options: [
                { label: 'String', value: 'string' },
                { label: 'Integer', value: 'number' },
                { label: 'Boolean', value: 'boolean' }
              ],
              placeholder: 'Select data type',
              disabled: this.readonlyMode
            }
          }
        },
        {
          headerName: 'Key',
          cellClass: 'ag-cell-full-width',
          cellRenderer: InputCellRendererComponent,
          cellRendererParams: {
            options: {
              placeholder: 'Enter key',
              disabled: this.readonlyMode
            }
          },
          field: 'key',
          minWidth: 210
        },
        {
          headerName: 'Value',
          field: 'value',
          cellClass: 'ag-cell-full-width',
          cellRenderer: InputCellRendererComponent,
          cellRendererParams: {
            options: {
              placeholder: 'Enter value',
              disabled: this.readonlyMode
            }
          },
          minWidth: 210
        },
        {
          hide: this.readonlyMode,
          headerName: '',
          cellClass: 'ag-right-aligned-cell',
          editable: false,
          minWidth: 52,
          maxWidth: 52,
          cellRenderer: IconActionsCellRendererComponent,
          cellRendererParams: {
            actions: [
              {
                iconName: 'trash-2',
                command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                  params?.api.applyTransaction({ remove: [params?.node.data] });
                },
                tooltip: {
                  text: 'Delete',
                  positionLeft: -15
                }
              }
            ]
          }
        }
      ],
      statusBar: this.readonlyMode
        ? undefined
        : {
            statusPanels: [
              {
                statusPanel: ButtonStatusBarComponent,
                align: 'left',
                statusPanelParams: {
                  button: {
                    label: 'Add New Key',
                    iconLeft: 'plus',
                    priority: 'transparent',
                    size: 'sm',
                    command: ({ params }: StatusBarEvent<StatusBarButtonParams>) => {
                      params.api.applyTransaction({ add: [{}] });
                    }
                  }
                }
              }
            ]
          }
    };
  }
}
