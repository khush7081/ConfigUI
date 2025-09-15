import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragAndDropFileComponent } from './drag-and-drop-file.component';
import { UiKitModule } from '../../ui-kit';
import { DirectivesModule } from '../../../directives/directives.module';
import { FileFormatPipe } from 'src/app/shared/pipes/file/file-format.pipe';
import { PipesModule } from 'src/app/shared/pipes/pipes.module';

@NgModule({
  declarations: [DragAndDropFileComponent],
  imports: [CommonModule, UiKitModule, DirectivesModule, PipesModule],
  exports: [DragAndDropFileComponent],
  providers: [FileFormatPipe]
})
export class DragAndDropFileModule {}
