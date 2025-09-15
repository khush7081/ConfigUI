import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { MessageService } from '@cnh/design-system/api';
import { FILE_ERROR_STATE } from '@constants/general.constants';
import { formatBytes, getMessageDisplayTime, uploadFile } from '../../../../utils/utils';

@Component({
  selector: 'cpm-drag-and-drop-file',
  templateUrl: './drag-and-drop-file.component.html',
  styleUrls: ['./drag-and-drop-file.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DragAndDropFileComponent {
  @ViewChild('inputFileRef', { static: false }) inputFileRef!: ElementRef;
  @Input() toastKey: string = 'drag-drop-toast';
  @Input() multipleFilesAllowed: boolean = false;
  @Input() size!: number;
  @Input() type!: string;
  @Input() format!: string;
  @Input() isMissing!: boolean;
  @Input() imgVisible: boolean = true;
  @Output() fileUpload = new EventEmitter<File[]>();

  constructor(private messageService: MessageService) {}

  get formatSize(): string {
    return formatBytes(Number(this.size));
  }

  public onFileDropped(fileList: FileList): void {
    if (this.validateFile(fileList)) {
      const files: File[] = uploadFile(fileList);
      this.fileUpload.emit(files);
    }
  }

  private validateFile(fileList: FileList | File[]): boolean {
    if (!this.multipleFilesAllowed && fileList.length > 1) {
      this.showMessage(FILE_ERROR_STATE.multiply.main, FILE_ERROR_STATE.multiply.subText);
      return false;
    } else if (this.validateFileType(fileList[0].type, fileList[0].name)) {
      const subTextMessageWithExtension = FILE_ERROR_STATE.type.subText.replace('{0}', this.format.toUpperCase());
      this.showMessage(FILE_ERROR_STATE.type.main, subTextMessageWithExtension);
      return false;
    } else if (fileList[0].size > this.size) {
      this.showMessage(FILE_ERROR_STATE.size.main, FILE_ERROR_STATE.size.subText);
      return false;
    } else {
      return true;
    }
  }

  private validateFileType(fileType: string, fileName: string): boolean {
    const fileExtension = fileName?.split('.').pop();
    if (
      (this.type && fileType !== this.type) ||
      (!this.type && !this.format.includes('.') && fileExtension !== this.format) ||
      (!this.type && this.format.includes('.') && !this.format.includes(fileExtension!))
    ) {
      return true;
    } else {
      return false;
    }
  }

  public fileBrowseHandler($event: Event): void {
    if (this.validateFile(($event.target as HTMLInputElement).files!)) {
      const files: File[] = uploadFile(($event.target as HTMLInputElement).files!);
      this.fileUpload.emit(files);
    }
    ($event.target as HTMLInputElement).value = '';
  }

  private showMessage(summary: string, detail: string): void {
    this.messageService.add({
      key: this.toastKey,
      severity: 'error',
      summary: summary,
      life: getMessageDisplayTime(`${summary} ${detail}`),
      detail
    });
  }
}
