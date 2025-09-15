import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { DialogRef } from '@cnh/design-system';
import { forkJoin, Observable, of, Subject } from 'rxjs';
import { ParametersService } from '../../../../modules/parameters/services/parameters.service';
import { mergeMap, takeUntil } from 'rxjs/operators';
import { GridOptions, SelectionChangedEvent } from 'ag-grid-community';
import { ParameterTemplate } from '../../../../modules/parameters/services/parameters-template.models';
import { Parameter } from '../../../../modules/parameters/services/parameters.models';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { ROW_SELECTION_COLUMN_DEFINITION } from '@constants/grid.constants';
import { ProfileParametersType } from '@interfaces/general.interface';
import { Grid } from '@interfaces/api.interface';
import { GridConfigModel } from '@interfaces/grid.interface';

@Component({
  selector: 'cpm-add-parameters-from-template-dialog',
  templateUrl: './add-parameters-from-template-dialog.component.html',
  styleUrls: ['./add-parameters-from-template-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddParametersFromTemplateDialogComponent implements OnInit, OnDestroy {
  public form = new UntypedFormGroup({
    name: new UntypedFormControl(''),
    description: new UntypedFormControl(''),
    parameters: new UntypedFormControl([], [Validators.required])
  });
  public templateNameOptions: ParameterTemplate[] = [];
  public selectedParameters: Parameter[] = [];
  public showTemplateDetail: boolean = false;
  public unsubscribeAll: Subject<void> = new Subject<void>();
  public canParametersGridConfig: GridOptions = {
    columnDefs: [
      ROW_SELECTION_COLUMN_DEFINITION,
      {
        headerName: 'CAN Parameter Name',
        field: 'name',
        minWidth: 200
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 180
      },
      {
        headerName: 'Line (Bus)',
        field: 'line',
        type: 'numericColumn',
        filter: 'agSetColumnFilter',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        minWidth: 100
      },
      {
        headerName: 'Bit Length',
        field: 'bitlen',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Start Bit',
        field: 'startbit',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Resolution',
        field: 'resolution',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressMenu: true,
        minWidth: 100
      },
      {
        headerName: 'Offset',
        field: 'offset',
        type: 'numericColumn',
        headerClass: 'ag-right-aligned-header',
        cellClass: 'ag-right-aligned-cell',
        suppressMenu: true,
        minWidth: 100
      }
    ],
    rowModelType: 'clientSide',
    rowSelection: 'multiple',
    onRowDataUpdated: ({ api }) => api.forEachNode(node => node.setSelected(true))
  };
  public signalParametersGridConfig: GridOptions = {
    columnDefs: [
      ROW_SELECTION_COLUMN_DEFINITION,
      {
        headerName: 'Display Name',
        field: 'displayName',
        minWidth: 210
      },
      {
        headerName: 'Family Code',
        field: 'familyCode',
        minWidth: 210
      },
      {
        headerName: 'URI',
        field: 'uri',
        minWidth: 260
      },
      {
        headerName: 'Parameter',
        field: 'parameter',
        minWidth: 180
      }
    ],
    rowModelType: 'clientSide',
    rowSelection: 'multiple',
    onRowDataUpdated: ({ api }) => api.forEachNode(node => node.setSelected(true))
  };

  constructor(
    public parametersService: ParametersService,
    private cd: ChangeDetectorRef,
    @Inject(DIALOG_DATA) public data: { currentParams: ProfileParametersType },
    private dialogRef: DialogRef
  ) {}

  ngOnInit(): void {
    this.getTemplates();
  }

  public onTemplateSelectionChange({ value }: { value: ParameterTemplate }): void {
    this.parametersService
      .getTemplateParameterByTemplateId(value.id)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(parameters => {
        this.showTemplateDetail = true;
        this.selectedParameters = parameters;
        this.form.patchValue({ description: value.description, parameters });
        this.cd.detectChanges();
      });
  }

  public onSelectionChanged({ api }: SelectionChangedEvent): void {
    this.selectedParameters = api.getSelectedRows();
  }

  public addParameters(): void {
    this.dialogRef.close(this.selectedParameters);
  }

  private templateService(body: GridConfigModel): Observable<Grid<ParameterTemplate>> {
    return this.data.currentParams.value === PARAMETERS_TYPES.can
      ? this.parametersService.getCanTemplateParameters(body)
      : this.parametersService.getSignalTemplateParameters(body);
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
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
        responses.forEach(response => this.templateNameOptions.push(...response.items));
        this.cd.detectChanges();
      });
  }
}
