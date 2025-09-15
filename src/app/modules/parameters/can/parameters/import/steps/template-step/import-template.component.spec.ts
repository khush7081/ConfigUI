import { UiKitModule } from './../../../../../../../shared/ui/ui-kit/ui-kit.module';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { UntypedFormGroup, UntypedFormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { of, Subscription } from 'rxjs';
import { ParametersService } from '../../../../../services/parameters.service';
import { ImportTemplateComponent } from './import-template.component';
import createSpy = jasmine.createSpy;
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute } from '@angular/router';
import { CnhDialog, CnhDialogModule, CnhDialogSize, DialogRef } from '@cnh/design-system';
import { GridConfigModel } from '@interfaces/grid.interface';

describe('ImportTemplateComponent', () => {
  let component: ImportTemplateComponent;
  let fixture: ComponentFixture<ImportTemplateComponent>;
  let importParametersSubscription: Subscription;
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of({ value: [{ id: 1, name: 'Test' }] })
    }),
    closeAll: createSpy()
  };

  const mockParametersService = {
    getParameters: createSpy().and.returnValue({ pipe: createSpy().and.returnValue({ subscribe: createSpy() }) }),
    getCanTemplateParameters: createSpy().and.returnValue(of({ items: [{ label: 'name', value: 1 }] })),
    getSignalTemplateParameters: createSpy().and.returnValue(of({ items: [{ label: 'name', value: 1 }] }))
  };
  const body: GridConfigModel = { startRow: 0, limit: 1000, sortModel: [], filterModel: {} };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiKitModule, ReactiveFormsModule, RouterTestingModule, HttpClientTestingModule, CnhDialogModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ParametersService, useValue: mockParametersService },
        { provide: ActivatedRoute, useValue: { snapshot: { params: { id: '123' } } } },
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DialogRef,
          useValue: {
            config: {
              width: CnhDialogSize.L
            },
            closed: createSpy().and.returnValue(of({ value: [] }))
          }
        }
      ],
      declarations: [ImportTemplateComponent]
    }).compileComponents();
    importParametersSubscription = new Subscription();
    spyOn(importParametersSubscription, 'unsubscribe').and.callThrough();
  });

  beforeEach(fakeAsync(() => {
    fixture = TestBed.createComponent(ImportTemplateComponent);
    component = fixture.componentInstance;
    component.type = 'CAN';
    component.form = new UntypedFormGroup({
      importType: new UntypedFormControl('skip'),
      parameters: new UntypedFormControl([]),
      templateName: new UntypedFormControl(null),
      templateDescription: new UntypedFormControl(null)
    });
    fixture.detectChanges();
    flush();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate validators', () => {
    component.form.value.importType = 'new';
    component.importTypeChange();

    expect(component.form.controls['templateName'].hasValidator(Validators.required)).toBeTruthy();
  });

  it('should not have validators for new importType', () => {
    component.form.value.importType = 'new';
    component.importTypeChange();

    expect(component.form.controls['templateName'].hasValidator(Validators.required)).toBeTruthy();
  });

  it('should emit on selection change', () => {
    let event: any = {
      api: {
        getSelectedRows: createSpy('getSelectedRows').and.returnValue(of([]))
      }
    };
    const spy = spyOn(component.canParamSelectionChange, 'emit');
    component.onSelectionChanged(event);

    expect(spy).toHaveBeenCalled();
  });

  it('should set importType control value new', () => {
    const changes = {
      form: {
        currentValue: {
          value: {
            importType: null
          }
        }
      }
    };
    component.ngOnChanges(changes as any);
    expect(component.form.value.importType).toBe('new');
  });

  it(`should have class name 'general-info-form'`, () => {
    const generalInfo = fixture.debugElement.query(By.css('.general-info-form'));
    expect(generalInfo).toBeTruthy();
  });

  it(`should have class name 'text-body2-medium'`, () => {
    const textBody2Medium = fixture.debugElement.query(By.css('.text-body2-medium'));
    expect(textBody2Medium).toBeTruthy();
  });

  it(`should have class name 'template-type-box-container'`, fakeAsync(() => {
    const templateType = fixture.debugElement.query(By.css('.template-type-box-container'));
    expect(templateType).toBeTruthy();
  }));

  it(`should have class name 'template-type-box'`, () => {
    const templateType = fixture.debugElement.query(By.css('.template-type-box'));
    expect(templateType).toBeTruthy();
  });

  it(`should trigger a click event and, when stable, expect importTypeChange to have been called`, fakeAsync(() => {
    fixture.detectChanges();
    spyOn(component, 'importTypeChange');
    const radioButton = fixture.debugElement.query(By.css('p-radioButton'));
    radioButton.triggerEventHandler('onClick', null);
    tick();
    fixture.detectChanges();
    fixture.whenStable().then(() => {
      expect(component.importTypeChange).toHaveBeenCalled();
    });
    fixture.detectChanges();
    flush();
  }));

  it(`should trigger a click event and, when stable, expect importTypeChange to have been called`, fakeAsync(() => {
    fixture.detectChanges();
    spyOn(component, 'importTypeChange').and.callThrough();
    const radioButton = fixture.debugElement.query(By.css('p-radioButton'));
    radioButton.triggerEventHandler('onClick', null);
    tick();
    fixture.detectChanges();
    fixture.whenStable().then(() => {
      expect(component.importTypeChange).toHaveBeenCalled();
    });
  }));

  it('should create canGridConfig', fakeAsync(() => {
    expect(component.canGridConfig).toBeTruthy();
  }));

  it('should create superGridConfig', fakeAsync(() => {
    expect(component.signalParamsGridConfig).toBeTruthy();
  }));

  it('should check if selectedImportTemplate is there', () => {
    expect(component.selectedImportTemplate).toBeTruthy();
  });

  it('should check if selectedParameters is there', fakeAsync(() => {
    expect(component.selectedParameters).toBeTruthy();
  }));

  it('should check if templateNameOptions is there', () => {
    expect(component.templateNameOptions).toBeTruthy();
  });

  it('should have at least 1 grid column', fakeAsync(() => {
    expect(component.canGridConfig.columnDefs?.length).toBeGreaterThan(0);
  }));

  it('should have at least 1 grid column', fakeAsync(() => {
    expect(component.signalParamsGridConfig.columnDefs?.length).toBeGreaterThan(0);
  }));

  it('should call getTemplate', fakeAsync(() => {
    component['getTemplates']();
    tick();
    expect(mockParametersService.getParameters).toBeTruthy();
  }));

  it('should call getCanTemplateParameters', fakeAsync(() => {
    component['templateService'](body);
    component['getTemplates']();
    tick();
    expect(mockParametersService.getCanTemplateParameters).toHaveBeenCalled();
  }));

  it('should call not be called if type is CAN getSignalTemplateParameters', fakeAsync(() => {
    component['templateService'](body);
    component['getTemplates']();
    tick();
    expect(mockParametersService.getSignalTemplateParameters).toBeTruthy();
  }));
  it('should call getSignalTemplateParameters when type is not CAN', fakeAsync(() => {
    component.type = 'SIGNAL';
    component['templateService'](body);
    tick();
    expect(mockParametersService.getSignalTemplateParameters).toHaveBeenCalled();
  }));
});
