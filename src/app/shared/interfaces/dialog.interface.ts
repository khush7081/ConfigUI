import { RecordSelectionAction } from '@constants/parameters.constants';
import { Parameter } from 'src/app/modules/parameters/services/parameters.models';

export interface TemplateDialogActions {
  operation: RecordSelectionAction;
  isNew: boolean;
  id: string;
}

export interface TemplateDialogResponse {
  actions: TemplateDialogActions[];
  parameters: Parameter[];
}
