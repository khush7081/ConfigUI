import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import { DialogRef } from '@cnh/design-system';
import { CatalogService } from '../../services/catalog.service';
import { MessageService } from '@cnh/design-system/api';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { getMessageDisplayTime } from '../../../../utils/utils';

@Component({
  selector: 'cpm-import-data-modal',
  templateUrl: './import-data-modal.component.html',
  styleUrls: ['./import-data-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ImportDataModalComponent implements OnDestroy {
  public file!: File | null;
  public isFilesMissing: boolean = false;
  public isLoading: boolean = false;
  private unsubscribeAll: Subject<void> = new Subject();

  constructor(
    public dialogRef: DialogRef,
    public catalogService: CatalogService,
    private messageService: MessageService
  ) {}

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }

  public importData(): void {
    if (!this.file) {
      this.isFilesMissing = true;
      return;
    }

    this.isLoading = true;
    this.catalogService
      .importDDICatalog(this.file)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(data => {
        const message = 'Import of DDIs Catalog has been started!';

        this.messageService.add({
          key: 'DDIs-catalog-msg',
          severity: 'info',
          life: getMessageDisplayTime(message),
          summary: message
        });
        this.dialogRef.close(data);
        this.isLoading = false;
      });
  }

  public onFileUpload(files: File[]): void {
    this.file = files[0];
    this.isFilesMissing = false;
  }

  public onDeleteFile(): void {
    this.file = null;
  }
}
