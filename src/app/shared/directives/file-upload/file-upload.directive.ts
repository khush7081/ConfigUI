import { Directive, Output, EventEmitter, HostBinding, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appDnd]'
})
export class FileUploadDirective {
  @HostBinding('class.fileover') fileOver: boolean = false;
  @Input() acceptedFormat: string = '';
  @Output() fileDropped = new EventEmitter<any>();

  @HostListener('dragover', ['$event']) onDragOver(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
    this.fileOver = true;
  }

  @HostListener('dragleave', ['$event']) public onDragLeave(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
    this.fileOver = false;
  }

  @HostListener('drop', ['$event']) public ondrop(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
    this.fileOver = false;

    const isSupportedFormat = (Array.from(evt.dataTransfer.files) as File[]).every((file: File) =>
      file.name.endsWith(this.acceptedFormat)
    );
    const files = evt.dataTransfer.files;

    if (files.length > 0 && isSupportedFormat) {
      this.fileDropped.emit(files);
    }
  }
}
