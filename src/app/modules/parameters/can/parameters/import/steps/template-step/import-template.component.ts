import {
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { UntypedFormGroup, Validators } from '@angular/forms';
import { GridOptions, SelectionChangedEvent } from 'ag-grid-community';
import { forkJoin, Observable, of } from 'rxjs';
import { ImportParamtersTemplateNameOptions } from 'src/app/modules/parameters/services/import-parameters-file.models';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { ParameterTemplate } from '../../../../../services/parameters-template.models';
import { Parameter } from '../../../../../services/parameters.models';
import { ROW_SELECTION_COLUMN_DEFINITION } from '@constants/grid.constants';
import { GridConfigModel } from '@interfaces/grid.interface';
import { Grid } from '@interfaces/api.interface';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { mergeMap } from 'rxjs/operators';

@Component({
  selector: 'cpm-import-template',
  templateUrl: './import-template.component.html',
  styleUrls: ['./import-template.component.scss']
})
export class ImportTemplateComponent implements OnInit, OnChanges {
  @Input() form!: UntypedFormGroup;
  @Input() type!: string;
  public selectedImportTemplate: string = 'new';
  public selectedParameters: Parameter[] = [];
  public templateNameOptions: ImportParamtersTemplateNameOptions[] = [];
  @Output() canParamSelectionChange = new EventEmitter<SelectionChangedEvent>();
  public canGridConfig: GridOptions = {
    onFirstDataRendered: params => params.api.forEachNode(node => node.setSelected(true)),
    columnDefs: [
      ROW_SELECTION_COLUMN_DEFINITION,
      {
        headerName: 'CAN Parameter Name',
        field: 'name',
        suppressColumnsToolPanel: true,
        minWidth: 180
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 170
      },
      {
        headerName: 'Line (Bus)',
        field: 'line',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        filter: 'agSetColumnFilter',
        minWidth: 100
      },
      {
        headerName: 'Bit Length',
        field: 'bitlen',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Start Bit',
        field: 'startbit',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Resolution',
        field: 'resolution',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Offset',
        field: 'offset',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressFiltersToolPanel: true,
        suppressMenu: true,
        minWidth: 90
      }
    ],
    rowModelType: 'clientSide',
    rowSelection: 'multiple'
  };

  public signalParamsGridConfig: GridOptions = {
    rowModelType: 'clientSide',
    rowSelection: 'multiple',
    onFirstDataRendered: params => params.api.forEachNode(node => node.setSelected(true)),
    columnDefs: [
      ROW_SELECTION_COLUMN_DEFINITION,
      {
        headerName: 'Super Signal Parameter Name',
        field: 'name',
        pinned: 'left',
        minWidth: 200,
        hide: true
      },
      {
        headerName: 'Display Name',
        field: 'displayName',
        minWidth: 200
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 180
      },
      {
        headerName: 'URI',
        field: 'uri',
        minWidth: 230
      },
      {
        headerName: 'Sub-Payload',
        field: 'payloadpath',
        minWidth: 120
      },
      {
        headerName: 'Parameter',
        field: 'parameter',
        minWidth: 120
      },
      {
        headerName: 'Value Type',
        field: 'valueType',
        minWidth: 120,
        hide: true
      },
      {
        headerName: 'Raw Unit Code',
        field: 'unitCode',
        hide: true,
        minWidth: 140,
        width: 140
      },
      {
        headerName: 'Sampling Frequency',
        field: 'samplingFrequency',
        minWidth: 120,
        hide: true
      },
      {
        headerName: 'Used in Template',
        field: 'usedInTemplate',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        hide: true,
        minWidth: 120
      }
    ]
  };

  constructor(public parametersService: ParametersService, private cd: ChangeDetectorRef) {}

  public importTypeChange(): void {
    this.form.controls['templateName'].setValidators(Validators.required);
    this.form.controls['templateName'].updateValueAndValidity();
    this.cd.detectChanges();
  }

  ngOnInit(): void {
    this.getTemplates();
  }

  private templateService(body: GridConfigModel): Observable<Grid<ParameterTemplate>> {
    return this.type === PARAMETERS_TYPES.can
      ? this.parametersService.getCanTemplateParameters(body)
      : this.parametersService.getSignalTemplateParameters(body);
  }

  private getTemplates(): void {
    const body: GridConfigModel = { startRow: 0, limit: 1000, sortModel: [], filterModel: {} };

    this.templateService(body)
      .pipe(
        mergeMap(totalRecordsData => {
          const totalPages = Math.ceil(totalRecordsData.totalRecords / 1000);

          if (totalPages === 1) {
            return of([totalRecordsData]);
          }

          const requests = [];

          for (let page = 0; page < totalPages; page++) {
            requests.push(
              this.templateService({
                ...body,
                limit: 1000,
                startRow: page * 1000
              })
            );
          }

          return forkJoin(requests);
        })
      )
      .subscribe((responses: Grid<ParameterTemplate>[]) => {
        responses.forEach(response =>
          this.templateNameOptions.push(
            ...response.items.map(template => ({
              label: template.name,
              value: template
            }))
          )
        );
      });
    this.cd.detectChanges();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.form.currentValue.value.importType === null) {
      this.form.controls['importType'].setValue('new');
      this.form.controls['templateName'].clearValidators();
      this.form.controls['templateName'].updateValueAndValidity();
    }
    this.cd.detectChanges();
  }

  public onSelectionChanged(event: SelectionChangedEvent) {
    this.selectedParameters = event.api.getSelectedRows();
    this.canParamSelectionChange.emit(event);
  }
}
