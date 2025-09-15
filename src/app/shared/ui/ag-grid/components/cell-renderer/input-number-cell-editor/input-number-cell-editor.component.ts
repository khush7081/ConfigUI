import { AfterViewInit, ChangeDetectionStrategy, Component, ViewChild, ViewContainerRef } from '@angular/core';
import { ICellEditorAngularComp } from 'ag-grid-angular';
import { ICellEditorParams } from 'ag-grid-community';

@Component({
  selector: 'cpm-input-number-cell-editor',
  templateUrl: './input-number-cell-editor.component.html',
  styleUrls: ['./input-number-cell-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InputNumberCellEditorComponent implements ICellEditorAngularComp, AfterViewInit {
  @ViewChild('input', { read: ViewContainerRef })
  public input!: ViewContainerRef;
  public params!: ICellEditorParams;
  public value!: number;

  ngAfterViewInit(): void {
    setTimeout(() => this.input.element.nativeElement.focus());
  }

  agInit(params: ICellEditorParams): void {
    this.params = params;
    this.value = this.params.value;
  }

  public getValue(): number {
    return this.value;
  }
}
