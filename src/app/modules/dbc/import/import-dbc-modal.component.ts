import { Component, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { DialogRef } from '@cnh/design-system';
import { MessageService } from '@cnh/design-system/api';
import { takeUntil } from 'rxjs/operators';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DBCService } from '../services/dbc.service';
import { getMessageDisplayTime } from '../../../utils/utils';

@Component({
  selector: 'cpm-import-dbc-modal',
  templateUrl: './import-dbc-modal.component.html',
  styleUrls: ['./import-dbc-modal.component.scss']
})
export class ImportDBCModalComponent implements OnDestroy {
  public form: UntypedFormGroup = new UntypedFormGroup({
    file: new UntypedFormControl(null, [Validators.required]),
    techType: new UntypedFormControl(null, [Validators.required, Validators.minLength(2), Validators.maxLength(9)])
  });
  public isLoading: boolean = false;
  private unsubscribeAll: Subject<void> = new Subject();

  constructor(public dialogRef: DialogRef, public dbcService: DBCService, private messageService: MessageService) {}

  public importData(): void {
    this.form.markAllAsTouched();

    Object.values(this.form.controls).forEach(control => {
      control.markAsDirty();
    });

    if (this.form.invalid) {
      return;
    }

    this.isLoading = true;
    this.dbcService
      .importDBC(this.form.value)
      .pipe(takeUntil(this.unsubscribeAll))
      .subscribe(() => {
        const message = `Import for ${this.form.value.techType} Tech Type has been started!`;

        this.messageService.add({
          key: 'DBC-parameters-msg',
          severity: 'info',
          life: getMessageDisplayTime(message),
          summary: message
        });
        this.dialogRef.close(this.form.value.techType);
        this.isLoading = false;
      });
  }

  public onFileUpload(files: File[]): void {
    this.form.patchValue({ file: files[0] });
  }

  public onDeleteFile(): void {
    this.form.patchValue({ file: null });
    this.form.controls.file.markAsUntouched();
  }

  ngOnDestroy(): void {
    this.unsubscribeAll.next();
    this.unsubscribeAll.complete();
  }
}
