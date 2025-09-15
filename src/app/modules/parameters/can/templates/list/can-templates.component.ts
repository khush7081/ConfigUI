import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { GridOptions } from 'ag-grid-community';
import { IconActionsCellRendererComponent } from 'src/app/shared/ui/ag-grid/components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { Subject } from 'rxjs';
import { debounceTime, mergeMap, takeUntil } from 'rxjs/operators';
import { ParametersService } from '../../../services/parameters.service';
import { SharedDataService } from 'src/app/shared/services/shared-data/shared-data.service';
import { CellRendererEvent, IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import { MessageService } from '@cnh/design-system/api';
import { Templates } from '../../../services/parameters-template.models';
import { Router } from '@angular/router';
import { ConfirmationDialogComponent } from '../../../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { CopyDialogComponent } from '../../../../../shared/ui/dialogs/copy-dialog/copy-dialog.component';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import { PERMISSIONS } from '@constants/permissions';
import { PermissionsService } from '../../../../../shared/services/permission/permission.service';
import { getMessageDisplayTime } from '../../../../../utils/utils';

@Component({
  selector: 'cpm-can-templates',
  templateUrl: './can-templates.component.html',
  styleUrls: ['../../parameters/list/can-parameters.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CanTemplatesComponent implements OnInit, OnDestroy {
  constructor(
    private route: Router,
    public parametersService: ParametersService,
    private sharedDataService: SharedDataService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef,
    private cnhDialog: CnhDialog,
    private permissionsService: PermissionsService
  ) {}

  public gridParams!: IconActionsCellRendererParams;
  public gridConfig: GridOptions = {
    columnDefs: [
      {
        headerName: 'Template Name',
        field: 'name',
        suppressColumnsToolPanel: true,
        minWidth: 300
      },
      {
        headerName: 'Description',
        field: 'description',
        minWidth: 400
      },
      {
        headerName: 'Actions',
        cellClass: 'ag-right-aligned-cell',
        headerClass: 'ag-right-aligned-header',
        suppressColumnsToolPanel: true,
        suppressFiltersToolPanel: true,
        resizable: false,
        suppressMenu: true,
        sortable: false,
        minWidth: 120,
        maxWidth: 120,
        hide: !this.hasPermissions([
          PERMISSIONS.TEMPLATES_CREATE,
          PERMISSIONS.TEMPLATES_UPDATE,
          PERMISSIONS.TEMPLATES_DELETE
        ]),
        cellRenderer: IconActionsCellRendererComponent,
        cellRendererParams: {
          actions: [
            {
              iconName: 'copy',
              tooltip: {
                text: 'Copy'
              },
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.gridParams = params!;
                const dialogRef = this.cnhDialog.open(CopyDialogComponent, {
                  width: CnhDialogSize.XS,
                  data: {
                    header: 'Copy Template',
                    inputLabel: 'Template Name',
                    inputValue: `Copy of ${params?.data.name}`,
                    placeholder: 'Template name'
                  }
                });

                dialogRef.closed.subscribe(templateName => {
                  if (templateName) {
                    this.copyTemplate(templateName as string);
                  }
                });
              }
            },
            {
              iconName: 'edit-3',
              tooltip: {
                text: 'Edit'
              },
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.route.navigate([`parameters/can/templates/edit/${params?.data.id}`]);
              }
            },
            {
              iconName: 'trash-2',
              tooltip: {
                text: 'Delete',
                positionLeft: -15
              },
              command: ({ params }: CellRendererEvent<IconActionsCellRendererParams>) => {
                this.deleteTemplate(params!);
              }
            }
          ]
        }
      }
    ]
  };
  public searchModel!: any;
  private unsubscribeAll: Subject<void> = new Subject();

  ngOnInit(): void {
    this.subscribeOnSearch();
  }

  ngOnDestroy(): void {
    this.sharedDataService.setData('');
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public copyTemplate(name: string): void {
    const reqBody: Templates = {
      name,
      description: this.gridParams.data.description,
      type: PARAMETERS_TYPES.can
    };

    let parametersIds: number[] = [];

    this.parametersService
      .getTemplateParameterByTemplateId(this.gridParams.data.id)
      .pipe(
        mergeMap(parameters => {
          parametersIds = parameters.map(param => param.id) as number[];
          return this.parametersService.postCanTemplate(reqBody);
        }),
        mergeMap(template =>
          this.parametersService.updateCanTemplateParameters(template.id, { params: parametersIds })
        ),
        takeUntil(this.unsubscribeAll)
      )
      .subscribe(() => {
        this.showMessage(`Copy of ${this.gridParams.data.name} has been created!`);
        this.refreshGrid();
      });
  }

  public refreshGrid(): void {
    this.gridParams.api.refreshServerSide({ purge: true });
  }

  private hasPermissions(permissions: string[]): boolean {
    return this.permissionsService.hasPermissions(permissions);
  }

  private deleteTemplate(params: IconActionsCellRendererParams): void {
    const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
      width: CnhDialogSize.S,
      data: {
        header: `Delete ${params?.data.name}`,
        message: `Template will be deleted from the system. The action won't affect any already created configurations. <br><br> Are you sure you want to delete <span class="text-body2-bold">${params?.data.name}</span>?`,
        acceptLabel: 'Yes, Delete'
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        this.parametersService
          .deleteTemplateById(params?.data.id)
          .pipe(takeUntil(this.unsubscribeAll))
          .subscribe(() => {
            this.showMessage(`${params?.data.name} was successfully deleted`);
            params?.api.sizeColumnsToFit();
            params?.api.refreshServerSide({ purge: true });
          });
      }
    });
  }

  private showMessage(summary: string): void {
    this.messageService.add({
      key: 'can-template-msg',
      severity: 'success',
      life: getMessageDisplayTime(summary),
      summary
    });
  }

  private subscribeOnSearch(): void {
    this.sharedDataService.data$.pipe(takeUntil(this.unsubscribeAll), debounceTime(300)).subscribe(data => {
      if (data) {
        this.searchModel = {
          condition: 'or',
          name: {
            type: 'contains',
            filter: data,
            filterType: 'text'
          },
          description: {
            filterType: 'text',
            type: 'contains',
            filter: data
          }
        };
      } else if (this.searchModel) {
        this.searchModel = {};
      }
      this.cd.detectChanges();
    });
  }
}
