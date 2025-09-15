import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DutyTreeStepComponent } from './duty-tree-step.component';
import { CnhDialog } from '@cnh/design-system';
import { of } from 'rxjs';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA, InjectionToken, Injector } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MessageService } from '@cnh/design-system/api';

describe('DutyTreeStepComponent', () => {
  let component: DutyTreeStepComponent;
  let fixture: ComponentFixture<DutyTreeStepComponent>;

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of([{ id: 1, name: 'Test' }])
    }),
    closeAll: createSpy()
  };

  const mockMessageService = {
    add: createSpy(),
    clear: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [DutyTreeStepComponent],
      providers: [
        { provide: CnhDialog, useValue: mockDialog },
        { provide: MessageService, useValue: mockMessageService },
        { provide: InjectionToken, useValue: '', multi: true }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DutyTreeStepComponent);
    component = fixture.componentInstance;

    spyOn(TestBed.get(Injector), 'get').and.returnValue({
      readonlyMode: false,
      form: new UntypedFormGroup({
        duties: new UntypedFormControl({
          configs: {
            duty: {
              Topic: 'duty',
              Priority: 1,
              Model: {
                test1: {
                  Yes: {
                    test2: {
                      Yes: 10,
                      No: {
                        test3: {
                          Yes: 13,
                          No: 21
                        }
                      }
                    }
                  },
                  No: 17
                }
              },
              Conditions: [
                {
                  Name: 'test1',
                  Rule: 'Application.ENG_OIL_TEMP<1'
                },
                {
                  Name: 'test2',
                  Rule: 'Application.ENG_OIL_TEMP<2'
                },
                {
                  Name: 'test3',
                  Rule: 'Application.ENG_OIL_TEMP>3'
                }
              ]
            }
          },
          models: ['696056185'],
          properties: {}
        }),
        longIdleThresholdSec: new UntypedFormControl(null),
        canParameters: new UntypedFormControl([{ name: 'ENG_OIL_TEMP', familyCode: 'ENG_OIL_TEMP' }]),
        signalParameters: new UntypedFormControl([]),
        complexParameters: new UntypedFormControl([])
      }),
      generalInfoForm: new UntypedFormGroup({
        deviceType: new UntypedFormControl('PCM')
      })
    });

    component.dutyForm = new UntypedFormGroup({
      id: new UntypedFormControl(null, [Validators.required]),
      source: new UntypedFormControl('can', [Validators.required]),
      condition: new UntypedFormControl(null, [Validators.required]),
      value: new UntypedFormControl(null, [Validators.required])
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should undo added item', () => {
    component['removedNode'] = {
      action: 'custom',
      data: 'KEY_ON',
      label: 'Key ON',
      children: []
    };

    component.undo({
      node: {
        action: 'creation',
        data: 'Yes',
        label: 'Yes',
        children: []
      },
      action: 'add'
    });
    expect(mockMessageService.clear).toHaveBeenCalled();
  });

  it('should undo deleted item', () => {
    component['removedNode'] = {
      action: 'custom',
      data: 'KEY_ON',
      label: 'Key ON',
      children: []
    };

    component.undo({
      node: {
        action: 'creation',
        data: 'Yes',
        label: 'Yes',
        children: []
      },
      action: 'delete'
    });
    expect(mockMessageService.clear).toHaveBeenCalled();
  });

  it('should delete T node', () => {
    const node = {
      letter: 'T',
      action: 'status',
      data: 'FIELD',
      label: 'Field',
      parent: {},
      children: []
    };

    component.deleteNode(node);
    expect(node.label).toBe('Yes');
  });

  it('should delete F node', () => {
    const node = {
      letter: 'F',
      action: 'status',
      data: 'FIELD',
      label: 'Field',
      parent: {},
      children: []
    };

    component.deleteNode(node);
    expect(node.label).toBe('No');
  });

  it('should delete N node', () => {
    const node = {
      letter: 'N',
      action: 'status',
      data: 'FIELD',
      label: 'Field',
      parent: {},
      children: []
    };

    component.deleteNode(node);
    expect(component.tree).toEqual([]);
  });

  it('should open confirmation dialog', () => {
    const node = {
      letter: 'N',
      action: 'status',
      data: 'FIELD',
      label: 'Field',
      parent: {},
      children: []
    };

    component.onDutyTreeActionClick({ node, index: 1 });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should open status dialog', () => {
    const node = {
      letter: 'N',
      action: 'status',
      data: 'FIELD',
      label: 'Field',
      parent: {},
      children: []
    };

    component.onDutyTreeActionClick({ node, index: 0 });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should open condition dialog', () => {
    const node = {
      letter: 'N',
      action: 'condition',
      data: {
        source: 'can',
        condition: 'lt',
        value: 123,
        id: {
          name: 'test'
        }
      },
      label: 'Field',
      parent: {},
      children: []
    };

    component.onDutyTreeActionClick({ node, index: 0 });
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('updateNumericField method', () => {
    component.updateNumericField({ value: 2 }, 'value');
    expect(component.dutyForm.value.value).toBe(2);
  });

  it('onCloseDialog method', () => {
    component.onCloseDialog();
    expect(component.editMode).toBeFalse();
  });

  it('openConditionDialog method', () => {
    component.editMode = false;
    component.openConditionDialog();
    expect(component.dutyForm.value.source).toBe('can');
  });

  it('addStatus method', () => {
    component['selectedNode'] = {};
    component.addStatus();
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('addCondition method if form is invalid', () => {
    component['selectedNode'] = {};
    component.addCondition();
    expect(component.dutyForm.invalid).toBeTruthy();
  });

  it('addCondition method if form is valid', () => {
    component.dutyForm.patchValue({
      source: 'can',
      value: 123,
      id: {
        name: 'test'
      },
      condition: {
        label: '>'
      }
    });
    component['selectedNode'] = {};
    component.addCondition();
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('addCondition method if form is valid', () => {
    component.dutyForm.patchValue({
      source: 'can',
      value: 123,
      id: {
        name: 'test'
      },
      condition: {
        label: '>'
      }
    });
    component.addCondition();
    expect(mockMessageService.add).toHaveBeenCalled();
  });

  it('should use system param if PCMR and source is system', () => {
    component.deviceType = 'PCMR';
    component.dutyForm.patchValue({
      source: 'system',
      value: true,
      id: {
        name: 'Keyon',
        displayName: 'Keyon',
        familyCode: 'keyon',
        parameterGroup: 'Power',
        parameterType: 'system'
      },
      condition: {
        label: '='
      }
    });

    component.setParameterOptions();
  });

  it('should patch and disable controls for system source', () => {
    component.deviceType = 'PCMR';
    component.dutyForm.patchValue({
      source: 'system',
      value: true,
      id: {
        name: 'Keyon',
        displayName: 'Keyon',
        familyCode: 'keyon',
        parameterGroup: 'Power',
        parameterType: 'system'
      },
      condition: {
        label: '='
      }
    });
    component.onParameterTypeChange('system');
  });

  it('should delete node on dialog confirm', () => {
    const node = {
      k: {
        Yes: {
          p1: {
            Yes: 13,
            No: 0
          }
        },
        No: {
          ki: {
            Yes: {
              p2: {
                Yes: 20,
                No: 0
              }
            },
            No: 0
          }
        }
      }
    };
    const dialogRef = {
      closed: of(true)
    };

    (mockDialog.open as jasmine.Spy).and.returnValue(dialogRef);

    const spy = spyOn(component, 'deleteNode');
    component.openDeleteConfirmationDialog(node);
    expect(spy).toHaveBeenCalledWith(node);
  });

  it('should reset duties when tree is empty', () => {
    component.tree = [];
    component.setDutiesToForm();
    expect(component.form.value.duties).toEqual({});
  });
});
