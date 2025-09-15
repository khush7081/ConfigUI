import { ChipCellRendererRule } from '@interfaces/cell-renderer.interface';

export enum ChipCellRendererColor {
  'red',
  'yellow',
  'green',
  'dark-grey',
  'light-grey'
}

export enum ChipCellRendererScreenName {
  'telemetry'
}

export const CHIP_CELL_RENDERER_RULE: ChipCellRendererRule[] = [
  { screen: [ChipCellRendererScreenName.telemetry], label: 'Not Added', color: ChipCellRendererColor['dark-grey'] },
  { screen: [ChipCellRendererScreenName.telemetry], label: 'Added', color: ChipCellRendererColor.green }
];
