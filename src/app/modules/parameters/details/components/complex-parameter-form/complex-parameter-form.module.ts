import { NgModule } from '@angular/core';
import { ComplexParameterFormComponent } from './complex-parameter-form.component';
import { SharedModule } from '../../../../../shared/ui/shared.module';
import { UiKitModule } from '../../../../../shared/ui/ui-kit';
import { ParamPreViewModule } from '../param-pre-view/param-pre-view.module';
import { AgGridTemplateModule } from '../../../../../shared/ui/ag-grid/ag-grid-template.module';

@NgModule({
  declarations: [ComplexParameterFormComponent],
  imports: [SharedModule, UiKitModule, ParamPreViewModule, AgGridTemplateModule],
  exports: [ComplexParameterFormComponent]
})
export class ComplexParameterFormModule {}
