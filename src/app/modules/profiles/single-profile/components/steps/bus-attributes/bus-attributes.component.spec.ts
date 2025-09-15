import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ColDef, RowNode } from 'ag-grid-community';
import { BusAttributesComponent } from './bus-attributes.component';
import { IconActionsCellRendererParams } from '@interfaces/cell-renderer.interface';
import createSpy = jasmine.createSpy;
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('BusAttributesComponent', () => {
  let component: BusAttributesComponent;
  let fixture: ComponentFixture<BusAttributesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BusAttributesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BusAttributesComponent);
    component = fixture.componentInstance;
    component.form = new UntypedFormGroup({
      lines: new UntypedFormControl([
        {
          baud: 250,
          isFREDLine: false,
          ecuName: '0000E01C003600A0',
          id: 0,
          isActive: false
        }
      ])
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add new CAN', () => {
    component.addNewCan();
    expect(component.busAttributesData.length).toBe(2);
  });

  describe('updateFormValue method', () => {
    it('should update form value when table data is present', () => {
      const nodes = [
        { data: { id: 1, key: 'test', dataType: 'number' } },
        { data: { id: 2, key: 'true', dataType: 'boolean' } },
        { data: { id: 3, key: 'true', dataType: 'string' } }
      ];
      const mockParams = {
        api: {
          forEachNode: (func: any) => {
            nodes.forEach(node => func(node));
          }
        }
      } as unknown as IconActionsCellRendererParams;
      const spy = spyOn(component.form, 'patchValue');
      component.updateFormValue(mockParams, 1);
      expect(spy).toHaveBeenCalled();
    });

    it('should update form value when table data is not present', () => {
      const mockParams = {
        api: { forEachNode: createSpy() }
      } as unknown as IconActionsCellRendererParams;
      const spy = spyOn(component.form, 'patchValue');
      component.updateFormValue(mockParams, 1);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('gridConfig property', () => {
    it('isExternalFilterPresent should be truthy', () => {
      component.ngOnInit();
      expect(component.gridConfig.isExternalFilterPresent).toBeTruthy();
    });

    it('doesExternalFilterPass should be truthy', () => {
      component.ngOnInit();
      expect(component.gridConfig.doesExternalFilterPass!({ data: { key: 'test' } } as RowNode)).toBeTruthy();
    });

    it('should action remove row', () => {
      const params = {
        node: { data: {} },
        api: {
          applyTransaction: createSpy()
        }
      };
      component.ngOnInit();
      (<ColDef>component.gridConfig.columnDefs![3]).cellRendererParams.actions[0].command({ params });
      expect(params.api.applyTransaction).toHaveBeenCalled();
    });

    it('should add new row', () => {
      const params = {
        api: { applyTransaction: createSpy() }
      };
      component.gridConfig.statusBar!.statusPanels[0].statusPanelParams.button.command({ params });
      expect(params.api.applyTransaction).toHaveBeenCalled();
    });
  });
  it('should update form value when table data is not present', () => {
    const mockParams = {
      api: {
        forEachNode: (func: any) => {
          func({ data: { key: 'id', dataType: 'string', value: '' } });
        }
      }
    } as unknown as IconActionsCellRendererParams;

    const gridIndex = 0;
    const initialLines = [
      {
        baud: 250,
        isFREDLine: false,
        ecuName: '0000E01C003600A0',
        id: 0,
        isActive: true
      }
    ];
    component.form.patchValue({ lines: initialLines });

    component.updateFormValue(mockParams, gridIndex);

    const expectedLines: any[] = [];
    expect(component.form.value.lines).toEqual(expectedLines);
  });

  it('should initialize busAttributesData correctly when lines are present', () => {
    component.form.patchValue({
      lines: [
        { id: 0, baud: 250, isFREDLine: false },
        { id: 1, baud: 500, isFREDLine: true }
      ]
    });
    component.readonlyMode = false;

    component.ngOnInit();

    const expectedData = [
      [
        { key: 'id', value: 0, dataType: 'number' },
        { key: 'baud', value: 250, dataType: 'number' },
        { key: 'isFREDLine', value: false, dataType: 'boolean' }
      ],
      [
        { key: 'id', value: 1, dataType: 'number' },
        { key: 'baud', value: 500, dataType: 'number' },
        { key: 'isFREDLine', value: true, dataType: 'boolean' }
      ]
    ];
    expect(component.busAttributesData).toEqual(expectedData);
  });
});
