import { NgModule } from '@angular/core';
import { FileUploadDirective } from './file-upload/file-upload.directive';
import { HasPermissionDirective } from './permission/permission';
import { FeatureToggleDirective } from './feature-toggle/feature-toggle.directive';
import { CopyClipboardDirective } from './copy-clipboard/copy-clipboard.directive';

@NgModule({
  declarations: [FileUploadDirective, HasPermissionDirective, FeatureToggleDirective, CopyClipboardDirective],
  exports: [FileUploadDirective, HasPermissionDirective, FeatureToggleDirective, CopyClipboardDirective]
})
export class DirectivesModule {}
