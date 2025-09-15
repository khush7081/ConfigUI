import { NgModule } from '@angular/core';
import { HeaderModule } from '@cnh/design-system/kit/components/header';
import { completeIconSet, CnhIconModule, IconsRegistry } from '@cnh/design-system/icons';
import { CnhMenuModule } from '@cnh/design-system/kit/components/menu';
import { TabsModule } from '@cnh/design-system/kit/components/tabs';
import { InputTextModule } from '@cnh/design-system/kit/components/inputtext';
import { InputSearchModule } from '@cnh/design-system/kit/components/inputsearch';
import { DropdownModule } from '@cnh/design-system/kit/components/dropdown';
import { ButtonModule, CnhButtonModule } from '@cnh/design-system/kit/components/button';
import { BreadcrumbModule } from '@cnh/design-system/kit/components/breadcrumb';
import { InputTextareaModule } from '@cnh/design-system/kit/components/inputtextarea';
import { FieldErrorsModule } from '../field-errors/field-errors.module';
import { FieldsetModule } from '@cnh/design-system/kit/components/fieldset';
import { CheckboxModule } from '@cnh/design-system/kit/components/checkbox';
import { CnhToastModule } from '@cnh/design-system/kit/components/toast';
import { CnhStepsModule } from '@cnh/design-system/kit/components/steps';
import { MessageService } from 'primeng/api';
import { CnhChipModule } from '@cnh/design-system/kit/components/chip';
import { ProgressSpinnerModule } from '@cnh/design-system/kit/components/progressspinner';
import { TooltipModule } from '@cnh/design-system/kit/components/tooltip';
import { CalendarModule } from '@cnh/design-system/kit/components/calendar';
import { SelectButtonModule } from '@cnh/design-system/kit/components/selectbutton';
import { CnhSplitButtonModule } from '@cnh/design-system/kit/components/split-button';
import { RadioButtonModule } from '@cnh/design-system/kit/components/radiobutton';
import { FormFieldModule } from '@cnh/design-system/kit/components/form-field';
import { InputSwitchModule } from '@cnh/design-system/kit/components/inputswitch';
import { InputNumberModule } from '@cnh/design-system/kit/components/inputnumber';
import { AutoCompleteModule } from '@cnh/design-system/kit/components/autocomplete';
import { ChnPanelMenuModule } from '@cnh/design-system/kit/components/panel-menu';
import { CnhDialogModule } from '@cnh/design-system/kit/components/dialog';
import { CnhInlineMessageModule } from '@cnh/design-system/kit/components/inline-message';
import { CnhToggleButtonModule } from '@cnh/design-system/kit/components/toggle-button';
import { CnhBadgeModule } from '@cnh/design-system/kit/components/badge';
import { CnhMultiSelectModule } from '@cnh/design-system/kit/components/multiselect';
import { CnhCardModule } from '@cnh/design-system/kit/components/card';

@NgModule({
  providers: [MessageService],
  exports: [
    HeaderModule,
    CnhIconModule,
    TabsModule,
    InputTextModule,
    InputSearchModule,
    DropdownModule,
    ButtonModule,
    CnhButtonModule,
    BreadcrumbModule,
    InputTextareaModule,
    FieldErrorsModule,
    FieldsetModule,
    CheckboxModule,
    CnhToastModule,
    CnhStepsModule,
    CnhChipModule,
    CnhButtonModule,
    ProgressSpinnerModule,
    TooltipModule,
    CalendarModule,
    SelectButtonModule,
    CnhSplitButtonModule,
    ButtonModule,
    SelectButtonModule,
    FormFieldModule,
    InputSwitchModule,
    InputNumberModule,
    RadioButtonModule,
    AutoCompleteModule,
    ChnPanelMenuModule,
    CnhToggleButtonModule,
    ChnPanelMenuModule,
    CnhDialogModule,
    CnhInlineMessageModule,
    CnhMenuModule,
    CnhBadgeModule,
    CnhMultiSelectModule,
    CnhCardModule
  ]
})
export class UiKitModule {
  constructor(private iconsRegistry: IconsRegistry) {
    this.iconsRegistry.registerIcons(completeIconSet);
  }
}
