import { CnhIconName } from '@cnh/design-system/icons';
import { ChipCellRendererColor, ChipCellRendererScreenName } from '@constants/cell-renderer.constants';
import { ICellRendererParams } from 'ag-grid-community';

export interface CellRendererEvent<T> {
  event?: Event;
  params?: T;
  menuSelectedText?: string;
}

export interface IconAction {
  iconName: CnhIconName;
  label?: string;
  command: (event?: CellRendererEvent<IconActionsCellRendererParams>) => void;
  tooltip: {
    text: string;
    position?: string;
    positionLeft?: number;
  };
  isHidden?: () => boolean;
  disabled?: boolean;
  menuRef?: any;
  buttonWithIcon?: boolean;
  visible?: boolean;
  menuItems?: DropdownOption[];
  iconLeft?: CnhIconName;
  iconRight?: CnhIconName;
  priority?: string;
}

export interface IconActionsCellRendererParams extends ICellRendererParams {
  actions: IconAction[];
}

export interface ActivateAction {
  command: (item: string, event?: CellRendererEvent<ActivateCellRendererParams>) => void;
}

export interface ActivateOptions {
  visible: boolean;
  label: string;
  menuItems: DropdownOption[];
  disabled: () => boolean;
}
export interface ActivateCellRendererParams extends ICellRendererParams {
  options: ActivateOptions;
  actions: ActivateAction;
  tooltip: {
    text: string;
    position?: string;
    positionLeft?: number;
  };
}

export interface CheckboxChangeEvent {
  event: Event;
  checked: boolean;
}

export interface CheckboxCellRendererParams extends ICellRendererParams {
  disabled: () => boolean;
  command: (params?: CheckboxCellRendererParams) => Promise<any>;
  tooltip: () => string;
}

export interface ActionButton {
  label: string;
  command: (event?: CellRendererEvent<ToggleButtonCellRendererParams>) => void;
}

export interface ToggleButtonCellRendererParams extends ICellRendererParams {
  primaryButton: ActionButton;
  secondaryButton: ActionButton;
  selectedItems?: () => any[];
}

export interface DropdownAction {
  options: DropdownOption[];
  placeholder: string;
  disabled?: boolean;
}

export interface DropdownOption {
  label: string;
  value: string | boolean | number;
}

export interface DropdownCellRendererParams extends ICellRendererParams {
  dropdown: DropdownAction;
}

export interface InputOptions {
  type?: string;
  placeholder: string;
  disabled?: boolean;
  tooltip?: string;
  tooltipPosition?: string;
  tooltipStyleClass?: string;
}

export interface InputCellRendererParams extends ICellRendererParams {
  options: InputOptions;
}

export interface LinkAction extends ICellRendererParams {
  iconName: CnhIconName;
  label?: string;
  command: (params?: CellRendererEvent<LinkAction>) => void;
  tooltip: {
    text: string;
    position?: string;
    positionLeft?: number;
  };
  visible?: boolean;
}

export interface ChipCellRendererParams extends ICellRendererParams {
  rule: ChipCellRendererRule[];
  label: string;
  class: string;
  screenName: ChipCellRendererScreenName;
  avatarUrl?: string;
  tooltip: {
    text: string;
    position?: string;
  };
  size?: string;
}

export interface ChipCellRendererRule {
  screen: ChipCellRendererScreenName[];
  label: string;
  color: ChipCellRendererColor;
}
