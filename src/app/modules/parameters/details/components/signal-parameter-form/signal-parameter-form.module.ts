import { NgModule } from '@angular/core';
import { SignalParameterFormComponent } from './signal-parameter-form.component';
import { SharedModule } from '../../../../../shared/ui/shared.module';
import { UiKitModule } from '../../../../../shared/ui/ui-kit/ui-kit.module';
import { ParamPreViewModule } from '../param-pre-view/param-pre-view.module';
import { AgGridTemplateModule } from '../../../../../shared/ui/ag-grid/ag-grid-template.module';

@NgModule({
  declarations: [SignalParameterFormComponent],
  imports: [SharedModule, UiKitModule, ParamPreViewModule, AgGridTemplateModule],
  exports: [SignalParameterFormComponent]
})
export class SignalParameterFormModule {}
