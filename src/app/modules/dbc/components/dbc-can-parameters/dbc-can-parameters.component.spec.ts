import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

import { DbcCanParametersComponent } from './dbc-can-parameters.component';
import { DBCService } from '../../services/dbc.service';
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

describe('DBCCanParametersComponent', () => {
  let component: DbcCanParametersComponent;
  let fixture: ComponentFixture<DbcCanParametersComponent>;
  const mockDbcService = {
    getCanParameterForTechType: () => of({ configurations: { id: 1, name: 'test' } })
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [ReactiveFormsModule],
      providers: [{ provide: DBCService, useValue: mockDbcService }, ChangeDetectorRef],
      declarations: [DbcCanParametersComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DbcCanParametersComponent);
    component = fixture.componentInstance;
    component.techType = {
      id: 1,
      destinationCatalog: 1,
      parametersCount: 1,
      lastSuccessDate: '2022-09-30T20:54:55.240380Z',
      lastSuccessImportedBy: {
        email: 'test@cnhind.com',
        firstName: 'test first',
        lastName: 'test last'
      },
      lastStatus: {
        blobFileUrl: 'http://url',
        statusDate: '2022-09-30T20:54:55.240380Z',
        importedBy: {
          email: 'test@cnhind.com',
          firstName: 'test first',
          lastName: 'test last'
        },
        status: 'Success'
      }
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call subscribeOnSearch locally', () => {
    component.ngOnInit();
    expect(component['subscribeOnSearch']).toBeTruthy();
  });

  it(`should have class name 'dbc-can-parameter-page'`, () => {
    const dbccanparameter = fixture.debugElement.query(By.css('.dbc-can-parameter-page'));
    expect(dbccanparameter).toBeTruthy();
  });

  it(`should have class name 'dbc-can-parameter-page-header'`, () => {
    const dbccanparameter = fixture.debugElement.query(By.css('.dbc-can-parameter-page-header'));
    expect(dbccanparameter).toBeTruthy();
  });

  it(`should have class name 'dbc-can-parameter-page-header-text'`, () => {
    const dbccanparameter = fixture.debugElement.query(By.css('.dbc-can-parameter-page-header-text'));
    expect(dbccanparameter).toBeTruthy();
  });

  it(`should have class name 'text-h1'`, () => {
    const dbccanparameter = fixture.debugElement.query(By.css('.text-h1'));
    expect(dbccanparameter).toBeTruthy();
  });
});
