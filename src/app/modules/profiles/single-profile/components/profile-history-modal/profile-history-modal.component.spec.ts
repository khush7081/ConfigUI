import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CnhDialogModule, DIALOG_DATA } from '@cnh/design-system/kit/components/dialog';
import { of } from 'rxjs';
import { ProfilesService } from '../../../services/profiles.service';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { CnhDialog } from '@cnh/design-system';
import createSpy = jasmine.createSpy;
import { ProfileHistoryModalComponent } from './profile-history-modal.component';
import { ColDef, ValueFormatterFunc } from 'ag-grid-community';

describe('ProfileHistoryModalComponent', () => {
  let component: ProfileHistoryModalComponent;
  let fixture: ComponentFixture<ProfileHistoryModalComponent>;

  const mockProfilesService = {
    getConfigurationHistory: createSpy().and.returnValue(of({ items: [] }))
  };
  const mockChangeDetectorRef = {
    detectChanges: createSpy()
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of('save')
    }),
    closeAll: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, CnhDialogModule],
      declarations: [ProfileHistoryModalComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef },
        { provide: ProfilesService, useValue: mockProfilesService },
        { provide: CnhDialog, useValue: mockDialog },
        {
          provide: DIALOG_DATA,
          useValue: {
            profile: {
              id: 1,
              name: '',
              properties: [],
              deviceType: '',
              description: '',
              faultCatalog: '',
              assignmentEntities: [],
              profiles: []
            }
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileHistoryModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should Event Type name', () => {
    expect(
      (<ValueFormatterFunc>(<ColDef>component.gridConfig.columnDefs![2]).valueFormatter)({
        value: 'added'
      } as any)
    ).toBe('Added');
  });

  it('should Field Changed name', () => {
    expect(
      (<ValueFormatterFunc>(<ColDef>component.gridConfig.columnDefs![3]).valueFormatter)({
        value: 'productItems'
      } as any)
    ).toBe('Product Items');

    expect(
      (<ValueFormatterFunc>(<ColDef>component.gridConfig.columnDefs![3]).valueFormatter)({
        value: 'productItems;name'
      } as any)
    ).toBe(['Product Items', 'Configuration Name'].join('\n'));
  });

  it('should Field Changed return correct cell style when field contains a semicolon', function () {
    const expectedStyle = {
      display: 'flex',
      alignItems: 'center',
      'white-space': 'pre-wrap',
      lineHeight: 'normal'
    };

    const result = (<any>(<ColDef>component.gridConfig.columnDefs![3])).cellStyle();

    expect(result).toEqual(expectedStyle);
  });

  it('should Field Changed return correct cell style when field does not contain a semicolon', function () {
    const expectedStyle = {
      display: 'flex',
      alignItems: 'center',
      'white-space': 'pre-wrap',
      lineHeight: 'normal'
    };

    const result = (<any>(<ColDef>component.gridConfig.columnDefs![3])).cellStyle();

    expect(result).toEqual(expectedStyle);
  });

  it('should Change to Field return correct cell style when field contains a semicolon', function () {
    const params = { data: { change: 'value1;value2' } };
    const expectedStyle = {
      display: 'flex',
      alignItems: 'center',
      'white-space': 'pre-wrap',
      lineHeight: 'normal'
    };

    const result = (<any>(<ColDef>component.gridConfig.columnDefs![4])).cellStyle(params);

    expect(result).toEqual(expectedStyle);
  });

  it('should Change to Field return correct cell style when field does not contain a semicolon', function () {
    const params = { data: { change: 'value1' } };
    const expectedStyle = {
      display: 'flex',
      alignItems: 'center',
      'white-space': 'pre-wrap',
      lineHeight: 'normal'
    };

    const result = (<any>(<ColDef>component.gridConfig.columnDefs![4])).cellStyle(params);

    expect(result).toEqual(expectedStyle);
  });
});
