import { IStatusPanelParams } from 'ag-grid-community';
import { CnhIconName } from '@cnh/design-system/icons';
import { Priority } from '@cnh/design-system/core/common-behaviors/priority';
import { Size } from '@cnh/design-system/core/common-behaviors/size';

export interface StatusBarEvent<T> {
  event: Event;
  params: T;
}

export interface StatusBarButton {
  priority: Priority;
  label: string;
  command: (event?: StatusBarEvent<StatusBarButtonParams>) => void;
  iconLeft?: CnhIconName;
  iconRight?: CnhIconName;
  size?: Size;
}

export interface StatusBarExpandButton {
  command: (event?: StatusBarEvent<StatusBarExpandButtonParams>) => void;
}

export interface StatusBarButtonParams extends IStatusPanelParams {
  button: StatusBarButton;
}

export interface StatusBarExpandButtonParams extends IStatusPanelParams {
  showMoreButton: StatusBarExpandButton;
  showLessButton: StatusBarExpandButton;
}
