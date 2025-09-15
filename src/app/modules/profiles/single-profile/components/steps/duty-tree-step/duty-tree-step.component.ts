import {
  ChangeDetectorRef,
  Component,
  Injector,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';
import { CnhDialog, CnhDialogSize } from '@cnh/design-system';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { InputOption, ParametersTypes } from '@interfaces/general.interface';
import { PARAMETERS_TYPES } from '@constants/general.constants';
import {
  DUTIES,
  DUTY_CONDITIONS,
  DUTY_CODES,
  PARAMETER_TYPES_DUTY_OPTIONS,
  DEVICE_TYPES
} from '@constants/profiles.constants';
import { TreeNode } from 'primeng/api';
import { token } from '../../setup-profile/setup-profile.component';
import { Parameter } from '../../../../../parameters/services/parameters.models';
import { CnhIconName } from '@cnh/design-system/icons';
import { MessageService } from '@cnh/design-system/api';
import { getMessageDisplayTime } from '../../../../../../utils/utils';
import { ConfirmationDialogComponent } from '../../../../../../shared/ui/dialogs/confirmation-dialog/confirmation-dialog.component';
import { getDutyConditionValue } from '../../../../profiles-utils/profiles-utils';
import { DutyConditionData, DutyModelTreeItem } from '../../../../services/profiles.model';
import { CPMValidators } from 'src/app/shared/validators/validators';

const TREE = {
  TYPE: {
    CONDITION: 'condition',
    STATUS: 'status'
  },

  LETTER: {
    T: 'T',
    F: 'F',
    N: 'N'
  },

  TEMPLATE_TYPE: {
    CUSTOM: 'custom',
    CREATION: 'creation'
  }
};

const YES_CHILD = {
  label: 'Yes',
  data: 'Yes',
  type: TREE.TEMPLATE_TYPE.CREATION,
  expanded: true,
  letter: TREE.LETTER.T,
  selectable: false
};

const NO_CHILD = {
  label: 'No',
  data: 'No',
  type: TREE.TEMPLATE_TYPE.CREATION,
  expanded: true,
  letter: TREE.LETTER.F,
  selectable: false
};

interface Condition {
  name: string;
  id: { [key: string]: any };
  source: string;
  path: string;
}

type DutyCode = keyof typeof DUTY_CODES;

const UNDO_ACTIONS = {
  add: 'add',
  delete: 'delete'
};

interface TreeItem extends TreeNode {
  type: 'custom' | 'creation';
  action: 'condition' | 'status';
  letter: 'Y' | 'F' | 'N';
}

@Component({
  selector: 'cpm-duty-tree-step',
  templateUrl: './duty-tree-step.component.html',
  styleUrls: ['./duty-tree-step.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DutyTreeStepComponent implements OnInit {
  public parameterTypes: InputOption[] = PARAMETER_TYPES_DUTY_OPTIONS;

  @ViewChild('dutyDialogRef') addConditionDialogRef!: TemplateRef<CnhDialog>;
  @ViewChild('addStatusDialogRef') addStatusDialogRef!: TemplateRef<CnhDialog>;
  public parameterOptions: Parameter[] = [];
  public parametersTypes: ParametersTypes = PARAMETERS_TYPES;
  public treeActionIcons: CnhIconName[] = ['edit-3', 'trash-2'];
  public duties = DUTIES.slice(1);
  public conditionTypes = DUTY_CONDITIONS;
  public statusValue: string = DUTIES[1].value;
  public undoAction!: string;
  public editMode: boolean = false;
  public priority: number = 0;
  public dutyForm: UntypedFormGroup = new UntypedFormGroup({
    name: new UntypedFormControl(null, [
      Validators.required,
      CPMValidators.forbiddenWordsValidator,
      CPMValidators.lowerCase
    ]),
    id: new UntypedFormControl(null, [Validators.required]),
    source: new UntypedFormControl('can', [Validators.required]),
    condition: new UntypedFormControl(null, [Validators.required]),
    value: new UntypedFormControl(null, [Validators.required]),
    path: new UntypedFormControl(null)
  });
  private selectedNode: any;
  private removedNode: any;
  private contentConditions: DutyConditionData[] = [];
  public readonlyMode: boolean = false;
  public deviceType!: string;
  constructor(
    protected cnhDialog: CnhDialog,
    private cd: ChangeDetectorRef,
    protected injector: Injector,
    private messageService: MessageService
  ) {}

  public form: UntypedFormGroup = new UntypedFormGroup({});
  public tree: TreeItem[] = [];

  get isRiotSystemSelected(): boolean {
    return this.deviceType === DEVICE_TYPES.PCMR && this.dutyForm.value?.source === 'system';
  }

  public ngOnInit(): void {
    const { form, readonlyMode, generalInfoForm } = this.injector.get(token);
    this.deviceType = generalInfoForm.getRawValue().deviceType;
    this.readonlyMode = readonlyMode;
    this.form = form;

    this.dutyForm.get('source')!.valueChanges.subscribe(v => this.onParameterTypeChange(v));

    if (this.deviceType === DEVICE_TYPES.PCMR) {
      this.conditionTypes = this.conditionTypes.filter(type => type.value !== 'neq');
    }

    if (form.value.duties?.configs && Object.keys(form.value.duties.configs?.duty).length > 0) {
      this.tree = [this.mapFormToTree(form.value.duties?.configs.duty.Model)];
      this.priority = form.value.duties?.configs.duty.Priority;
      this.setDutiesToForm();
    }
  }

  private buildSystemKeyon(): any /* or Parameter Mapping */ {
    return {
      name: 'Keyon',
      displayName: 'Keyon',
      familyCode: 'keyon',
      parameterGroup: 'Power',
      parameterType: 'system'
    };
  }

  public addCondition(): void {
    this.validateDutyForm();

    if (this.dutyForm.invalid) {
      return;
    }

    const dutySelection = this.dutyForm.getRawValue();
    let label: string;

    if (this.isRiotSystemSelected) {
      const boolStr = dutySelection.value ? 'true' : 'false';
      dutySelection.id = this.buildSystemKeyon();
      dutySelection.path = `Power.keyon=${boolStr}`; // expression as required
      label = `${dutySelection.name}: Keyon = ${boolStr}`;
    } else {
      label = `${dutySelection.name}: ${dutySelection.id.name} ${dutySelection.condition.label} ${dutySelection.value}`;
      const grpParamWithoutSpecialChar = dutySelection.id.parameterGroup?.replace(/[^a-zA-Z0-9]/g, '');
      dutySelection.path = `${grpParamWithoutSpecialChar}.${dutySelection.id.familyCode}${dutySelection.condition.label}${dutySelection.value}`;
    }

    if (this.selectedNode === undefined) {
      this.setBaseTree(label, dutySelection);
    } else {
      this.selectedNode.label = label;
      this.selectedNode.type = TREE.TEMPLATE_TYPE.CUSTOM;
      this.selectedNode.action = TREE.TYPE.CONDITION;

      this.selectedNode.data = dutySelection;

      if (!this.editMode) {
        this.selectedNode.children = this.getDefaultChildren();
      }
    }

    this.setDutiesToForm();

    const message = this.editMode
      ? 'Changes for Condition have been saved successfully!'
      : `New Condition "${dutySelection.name}" was added!`;

    this.showSuccessMessage(message, this.editMode ? undefined : { node: this.selectedNode, action: UNDO_ACTIONS.add });

    this.editMode = false;
    this.cd.detectChanges();
  }

  public addStatus(): void {
    this.selectedNode.action = TREE.TYPE.STATUS;
    this.selectedNode.type = TREE.TEMPLATE_TYPE.CUSTOM;

    const selectedDuty = this.duties.find(duty => duty.value === this.statusValue);

    if (selectedDuty !== undefined) {
      this.selectedNode.data = selectedDuty.value;
      this.selectedNode.label = selectedDuty.label;
    }

    this.setDutiesToForm();

    const message = this.editMode
      ? 'Changes for Status have been saved successfully!'
      : `New Status "${selectedDuty!.label}" was added!`;

    this.showSuccessMessage(message, this.editMode ? undefined : { node: this.selectedNode, action: UNDO_ACTIONS.add });

    this.editMode = false;
    this.cd.detectChanges();
  }

  public mapTreeToForm(node: TreeItem): any {
    if (node?.data !== undefined) {
      if (node?.action === TREE.TYPE.CONDITION && node.children !== undefined) {
        const { name, path } = node.data as Condition;

        this.contentConditions.push({ Name: name, Rule: path });

        return {
          [name]: {
            Yes: this.mapTreeToForm(node.children[0] as TreeItem),
            No: this.mapTreeToForm(node.children[1] as TreeItem)
          }
        };
      } else {
        return DUTY_CODES[node.data as DutyCode];
      }
    }
  }

  public mapFormToTree(node: DutyModelTreeItem, letter?: string): TreeItem {
    const [name, children] = Object.entries(node)[0] as [string, DutyModelTreeItem];
    const rule = this.form.value.duties.configs.duty.Conditions.find(
      ({ Name }: DutyConditionData) => Name.toLowerCase() === name.toLowerCase()
    )?.Rule;
    const ruleAfterFirstDot = rule.split('.').slice(1).join('.');
    // const paramGrp = rule.split('.')[0];
    const { type, value, parameterName } = getDutyConditionValue(ruleAfterFirstDot as string);
    const parameter: Parameter = [
      ...this.form.value.canParameters,
      ...this.form.value.signalParameters,
      ...this.form.value.complexParameters
    ].find(
      ({ familyCode: paramName, displayName }: Parameter) =>
        parameterName === paramName || displayName === parameterName //&& paramGrp === parameterGroup?.replace(/[^a-zA-Z0-9]/g, '')
    );

    const isSystemKeyon = rule?.toLowerCase()?.startsWith('power.keyon=') || parameterName?.toLowerCase() === 'keyon';
    const paramForUi: any = parameter ?? (isSystemKeyon ? this.buildSystemKeyon() : parameter);

    return {
      label: `${name}: ${paramForUi?.name || paramForUi?.displayName} ${type} ${value}`,
      data: {
        name,
        id: paramForUi,
        path: rule,
        condition: DUTY_CONDITIONS.find(({ label }) => label === type),
        source: paramForUi.parameterType?.toLowerCase(),
        value: isSystemKeyon ? value : Number(value)
      },
      type: TREE.TEMPLATE_TYPE.CUSTOM,
      action: TREE.TYPE.CONDITION,
      letter: letter || TREE.LETTER.N,
      expanded: true,
      selectable: false,
      children: [
        typeof children.Yes === 'number'
          ? ({
              ...YES_CHILD,
              label: DUTIES.find(({ code }) => code === children.Yes)!.label,
              action: TREE.TYPE.STATUS,
              data: DUTIES.find(({ code }) => code === children.Yes)!.value,
              type: TREE.TEMPLATE_TYPE.CUSTOM
            } as TreeItem)
          : this.mapFormToTree(children.Yes, TREE.LETTER.T),
        typeof children.No === 'number'
          ? ({
              ...NO_CHILD,
              label: DUTIES.find(({ code }) => code === children.No)!.label,
              data: DUTIES.find(({ code }) => code === children.No)!.value,
              action: TREE.TYPE.STATUS,
              type: TREE.TEMPLATE_TYPE.CUSTOM
            } as TreeItem)
          : this.mapFormToTree(children.No, TREE.LETTER.F)
      ]
    } as TreeItem;
  }

  public openDeleteConfirmationDialog(node: any): void {
    this.removedNode = Object.assign({}, node);

    const type = node.action === TREE.TYPE.CONDITION ? 'Condition' : 'Status';
    const label = node.action === TREE.TYPE.CONDITION ? node.data.name : node.label;
    const dialogRef = this.cnhDialog.open(ConfirmationDialogComponent, {
      data: {
        header: `Delete ${type}`,
        message: `Are you sure you want to delete <span class="text-body2-bold">${label}</span> ${node.action}?`
      }
    });

    dialogRef.closed.subscribe(data => {
      if (data) {
        this.deleteNode(node);

        this.showSuccessMessage(`${label} has been deleted from the profile!`, {
          node,
          action: UNDO_ACTIONS.delete
        });
      }
    });
  }

  public deleteNode(node: any): void {
    if (node?.parent === undefined) {
      this.tree = [];
      this.selectedNode = node?.parent;

      this.setDutiesToForm();
      this.cd.detectChanges();

      return;
    }

    if (node?.letter === 'T') {
      node.label = 'Yes';
      node.data = 'Yes';
    } else if (node?.letter === 'F') {
      node.label = 'No';
      node.data = 'No';
    } else {
      this.tree = [];

      return;
    }

    node.children = [];
    node.type = TREE.TEMPLATE_TYPE.CREATION;

    this.setDutiesToForm();
    this.cd.detectChanges();
  }

  public openStatusDialog() {
    this.messageService.clear();

    this.statusValue = this.editMode ? this.selectedNode.data : DUTIES[1].value;

    this.cnhDialog.open(this.addStatusDialogRef, {
      width: CnhDialogSize.XS
    });
  }

  public openConditionDialog(): void {
    this.messageService.clear();

    if (this.editMode) {
      this.dutyForm.setValue({
        ...this.selectedNode.data,
        id: {
          ...this.selectedNode.data.id,
          name: this.selectedNode.data.id.name || this.selectedNode.data.id.displayName
        }
      });
    } else {
      this.dutyForm.reset({ source: 'can' });
    }

    this.onParameterTypeChange(this.dutyForm.value.source);

    this.cnhDialog.open(this.addConditionDialogRef, {
      width: CnhDialogSize.S
    });
  }

  public editNode(node: any): void {
    this.selectNode(node);
    this.editMode = true;

    if (node.action === 'condition') {
      this.openConditionDialog();
    } else {
      this.openStatusDialog();
    }
  }

  public selectNode(node: any) {
    this.selectedNode = node;
  }

  public updateNumericField({ value }: { value: number }, field: string): void {
    this.dutyForm.patchValue({ [field]: value });
  }

  public onCloseDialog(): void {
    this.editMode = false;
    this.cd.detectChanges();
  }

  public undo({ node, action }: any): void {
    if (action === UNDO_ACTIONS.delete) {
      node.type = TREE.TEMPLATE_TYPE.CUSTOM;
      node.data = this.removedNode.data;
      node.label = this.removedNode.label;

      node.children = this.removedNode.children || [];

      if (!node.parent) {
        this.tree = [node];
      }

      this.setDutiesToForm();
    } else {
      this.deleteNode(this.selectedNode);
    }

    this.cd.detectChanges();
    this.messageService.clear();
  }

  public onDutyTreeActionClick({ index, node }: { index: number; node: any }): void {
    this.messageService.clear();

    if (index === 0) {
      this.editNode(node);
    } else {
      this.openDeleteConfirmationDialog(node);
    }
  }

  private reloadTree(): void {
    this.tree = Object.assign(this.tree);
  }

  private setBaseTree(label: string, data: any): void {
    this.tree = [
      {
        label: label,
        data: data,
        type: TREE.TEMPLATE_TYPE.CUSTOM,
        expanded: true,
        action: TREE.TYPE.CONDITION,
        letter: TREE.LETTER.N,
        selectable: false,
        children: this.getDefaultChildren()
      } as TreeItem
    ];
  }

  private getDefaultChildren(): TreeItem[] {
    return [
      {
        ...YES_CHILD
      },
      {
        ...NO_CHILD
      }
    ] as TreeItem[];
  }

  public onParameterTypeChange(sourceValue: string): void {
    const idCtrl = this.dutyForm.get('id')!;
    const condCtrl = this.dutyForm.get('condition')!;

    if (this.deviceType === DEVICE_TYPES.PCMR && sourceValue === 'system') {
      this.conditionTypes = [{ label: '=', value: 'eq' }];
      this.parameterOptions = [this.buildSystemKeyon()];

      this.dutyForm.patchValue(
        {
          id: this.buildSystemKeyon(),
          condition: { label: '=', value: 'eq' },
          value: this.selectedNode?.data?.value ?? true
        },
        { emitEvent: false }
      );

      this.conditionTypes = [{ label: '=', value: 'eq' }];

      //freeze controls
      if (!idCtrl.disabled) idCtrl.disable({ emitEvent: false });
      if (!condCtrl.disabled) condCtrl.disable({ emitEvent: false });

      return;
    }

    this.conditionTypes =
      this.deviceType === DEVICE_TYPES.PCMR ? DUTY_CONDITIONS.filter(t => t.value !== 'neq') : DUTY_CONDITIONS;

    if (idCtrl.disabled) idCtrl.enable({ emitEvent: false });
    if (condCtrl.disabled) condCtrl.enable({ emitEvent: false });

    // Rebuild the normal parameter list
    this.setParameterOptions(true);
  }

  public setParameterOptions(skipLockCheck = false): void {
    if (!skipLockCheck && this.deviceType === DEVICE_TYPES.PCMR && this.dutyForm.value.source === 'system') {
      this.onParameterTypeChange('system');
      return;
    }

    const paramList: Parameter[] = this.form.value?.[`${this.dutyForm.value.source}Parameters`] || [];

    this.parameterOptions = paramList.map((parameter: Parameter) => ({
      ...parameter,
      name: parameter.name || parameter.displayName
    }));

    if (!!this.form.value.dutyTree && !!this.selectedNode.data.id) {
      this.updateCanIdInDutyTree(this.selectedNode.data.id, this.parameterOptions);
    }
  }

  private validateDutyForm(): void {
    Object.values(this.dutyForm.controls).forEach(control => {
      control.markAsTouched();
      control.markAsDirty();
    });
  }

  public setDutiesToForm(): void {
    this.validatePriority();
    this.reloadTree();
    this.cnhDialog.closeAll();

    if (this.tree.length > 0) {
      this.contentConditions = [];

      const duties = {
        configs: {
          duty: {
            Topic: 'duty',
            Priority: this.priority,
            Model: this.mapTreeToForm(this.tree[0]),
            Conditions: this.contentConditions
          }
        }
      };

      this.form.patchValue({ duties });
    } else {
      this.form.patchValue({ duties: {} });
    }

    this.form.patchValue({ dutyTree: this.tree[0] || null });
  }

  private validatePriority(): void {
    this.priority = this.priority === null ? 0 : this.priority;
  }

  private showSuccessMessage(summary: string, data?: any): void {
    this.messageService.add({
      key: 'duty-tree-toast',
      severity: 'success',
      contentStyleClass: data !== undefined ? '' : 'toast-message-only',
      life: getMessageDisplayTime(summary),
      summary,
      data
    });
  }

  public updateCanIdInDutyTree(selectedNodeParam: Parameter, parameters: Parameter[]): void {
    let match = parameters.find(item => item.canId === selectedNodeParam.canId);
    if (match) {
      this.dutyForm.setValue({
        ...this.selectedNode.data,
        id: {
          ...match,
          name: this.selectedNode.data.id.name || this.selectedNode.data.id.displayName
        }
      });
      this.cd.detectChanges();
    }
  }
}
