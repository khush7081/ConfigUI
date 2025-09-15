import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { DialogRef } from '@cnh/design-system';
import { CopyDialogData } from '@interfaces/general.interface';
import { ProfilesService } from 'src/app/modules/profiles/services/profiles.service';
import { getMessageDisplayTime } from 'src/app/utils/utils';
import { MessageService } from '@cnh/design-system/api';

@Component({
  selector: 'cpm-copy-dialog',
  templateUrl: './copy-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CopyDialogComponent implements OnInit {
  public form = new UntypedFormGroup({
    inputValue: new UntypedFormControl('', [Validators.required])
  });
  public buttonLabel: string;
  public description: string;
  public isLoading = false;

  constructor(
    @Inject(DIALOG_DATA) public data: CopyDialogData,
    public dialogRef: DialogRef,
    private profilesService: ProfilesService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef
  ) {
    this.buttonLabel = data.buttonLabel || 'Make a Copy';
    this.description = data.description || '';
  }

  ngOnInit(): void {
    this.form.controls.inputValue.setValue(this.data.inputValue);
  }

  public copy(): void {
    this.form.controls.inputValue.markAsDirty();
    this.form.markAllAsTouched();

    if (this.form.valid) {
      if (this.data.configurations) {
        this.isLoading = true;
        this.profilesService
          .dulplicateProfile(
            this.data.configurations.id,
            this.form.value.inputValue,
            this.data.configurations.revisions[this.data.configurations.revisions.length - 1]?.version
          )
          .subscribe({
            next: () => {
              this.showSuccessMessageOnDuplicate('Profile duplicated successfully');
              this.dialogRef.close(this.form.value.inputValue);
            },
            error: () => {
              this.isLoading = false;
              this.form.controls.inputValue.setErrors({ duplicate: true });
              this.cd.markForCheck();
            }
          });
      } else {
        this.dialogRef.close(this.form.value.inputValue);
      }
    }
  }

  private showSuccessMessageOnDuplicate(summary: string): void {
    this.messageService.add({
      key: 'update-profile-msg',
      severity: 'success',
      summary: summary,
      life: getMessageDisplayTime(summary)
    });
  }
}
