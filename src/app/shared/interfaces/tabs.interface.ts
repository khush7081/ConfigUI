export interface ParametersTabs {
  header: string;
  path: string;
  value?: string;
  disabled?: boolean;
}

export interface TabsEvent {
  originalEvent: PointerEvent;
  index: number;
}

export interface ProductTypeTabs extends ParametersTabs {
  supportedDeviceTypes: string[];
}
