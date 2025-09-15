import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AgGridTemplateComponent } from './ag-grid-template.component';
import { AgGridModule } from 'ag-grid-angular';
import { UiKitModule } from '../ui-kit/ui-kit.module';
import { SharedModule } from '../shared.module';
import { IconActionsCellRendererComponent } from './components/cell-renderer/icon-actions-cell-renderer/icon-actions-cell-renderer.component';
import { CheckboxCellRendererComponent } from './components/cell-renderer/checkbox-cell-renderer/checkbox-cell-renderer.component';
import { ToggleButtonCellRendererComponent } from './components/cell-renderer/toggle-button-cell-renderer/toggle-button-cell-renderer.component';
import { ButtonStatusBarComponent } from './components/status-bar/button-status-bar/button-status-bar.component';
import { DropdownCellRendererComponent } from './components/cell-renderer/dropdown-cell-renderer/dropdown-cell-renderer.component';
import { InputCellRendererComponent } from './components/cell-renderer/input-cell-renderer/input-cell-renderer.component';
import { EmailCellRendererComponent } from './components/cell-renderer/email-cell-renderer/email-cell-renderer.component';
import { LoadingOverlayComponent } from './components/loading-overlay/loading-overlay.component';
import { DateFilterComponent } from './components/column-filter/date-filter/date-filter.component';
import { ListCellRendererComponent } from './components/cell-renderer/list-cell-renderer/list-cell-renderer.component';
import { DateCellRendererComponent } from './components/cell-renderer/date-cell-renderer/date-cell-renderer.component';
import { ExpandButtonStatusBarComponent } from './components/status-bar/expand-button-status-bar/expand-button-status-bar.component';
import { ActivateCellRendererComponent } from './components/cell-renderer/activate-cell-renderer/activate-cell-renderer.component';
import { InputNumberCellEditorComponent } from './components/cell-renderer/input-number-cell-editor/input-number-cell-editor.component';
import { LinkCellRendererComponent } from './components/cell-renderer/link-cell-renderer/link-cell-renderer.component';
import { TextWrapCellRendererComponent } from './components/cell-renderer/text-wrap-cell-renderer/text-wrap-cell-renderer.component';
import { ChipCellRendererComponent } from './components/cell-renderer/chip-cell-renderer/chip-cell-renderer.component';
import { LinkButtonCellRendererComponent } from './components/cell-renderer/link-button-cell-renderer/link-button-cell-renderer.component';

@NgModule({
  declarations: [
    AgGridTemplateComponent,
    IconActionsCellRendererComponent,
    CheckboxCellRendererComponent,
    ToggleButtonCellRendererComponent,
    EmailCellRendererComponent,
    ButtonStatusBarComponent,
    DropdownCellRendererComponent,
    InputCellRendererComponent,
    LoadingOverlayComponent,
    ListCellRendererComponent,
    DateCellRendererComponent,
    DateFilterComponent,
    ExpandButtonStatusBarComponent,
    ActivateCellRendererComponent,
    InputNumberCellEditorComponent,
    LinkCellRendererComponent,
    TextWrapCellRendererComponent,
    ChipCellRendererComponent,
    LinkButtonCellRendererComponent
  ],
  imports: [AgGridModule, UiKitModule, SharedModule],
  exports: [AgGridTemplateComponent],
  providers: [DatePipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AgGridTemplateModule {}
