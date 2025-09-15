import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { CatalogPage } from './catalog.page';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CnhDialog } from '@cnh/design-system';
import { CatalogService } from './services/catalog.service';
import { MessageService } from '@cnh/design-system/api';
import createSpy = jasmine.createSpy;
import { ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

describe('CatalogPage', () => {
  let component: CatalogPage;
  let fixture: ComponentFixture<CatalogPage>;

  const mockCatalogService = {
    getProfiles: () => of({ configurations: { id: 1, name: 'test' } }),
    getCatalogStatus: createSpy().and.returnValue(
      of({
        lastStatus: { status: 'SUCCESS' }
      })
    )
  };

  const mockDialog = {
    open: createSpy().and.returnValue({
      closed: of('test data')
    })
  };

  const mockMessageService = {
    add: createSpy()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: CatalogService, useValue: mockCatalogService },
        { provide: MessageService, useValue: mockMessageService },
        { provide: CnhDialog, useValue: mockDialog },
        ChangeDetectorRef
      ],
      declarations: [CatalogPage]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CatalogPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open import modal', () => {
    component.importData();
    expect(mockDialog.open).toHaveBeenCalled();
  });

  it('should subscribe on search', fakeAsync(() => {
    component.ngOnInit();
    component.searchValue.setValue('test');
    tick(1000);
    expect(component.externalFilters).toEqual({
      ddEntityNumber: {
        filterType: 'text',
        type: 'equals',
        filter: 'test'
      },
      ddEntityName: {
        filterType: 'text',
        type: 'equals',
        filter: 'test'
      }
    });
  }));

  it('should get CatalogStatus', () => {
    component['getCatalogStatus']();

    expect(mockCatalogService.getCatalogStatus).toHaveBeenCalled();
  });

  it('should show success message', fakeAsync(() => {
    component.ddiCatalogGridRef = {
      gridApi: {
        refreshServerSide: createSpy()
      }
    } as any;
    component.updatedDetail = 'PENDING';
    component['observeCatalogStatus']();
    tick(3000);
    expect(mockMessageService.add).toHaveBeenCalled();
    component['unsubscribeAll'].next();
    component['unsubscribeAll'].complete();
  }));

  it('should expect `catalog-page` to be there', () => {
    const catalogPage = fixture.debugElement.query(By.css('.catalog-page'));
    expect(catalogPage).toBeTruthy();
  });

  it('should expect `catalog-page-header` to be there', () => {
    const catalogPage = fixture.debugElement.query(By.css('.catalog-page-header'));
    expect(catalogPage).toBeTruthy();
  });

  it('should expect `catalog-page-header-text` class to be there', () => {
    const catalogPage = fixture.debugElement.query(By.css('.catalog-page-header-text'));
    expect(catalogPage).toBeTruthy();
  });

  it('should expect `text-h1` class to be there', () => {
    const catalogPage = fixture.debugElement.query(By.css('.text-h1'));
    expect(catalogPage).toBeTruthy();
  });

  it('should expect `right-panel` class to be there ', () => {
    const catalogPage = fixture.debugElement.query(By.css('.right-panel'));
    expect(catalogPage).toBeTruthy();
  });

  it('should expect `cnh-chip__pending` to be there', fakeAsync(() => {
    const catalogPage = fixture.debugElement.query(By.css('.cnh-chip__pending'));
    tick(3000);
    expect(catalogPage).toBeNull();
  }));

  it('should expect `right-panel__search` to be there', () => {
    const catalogPage = fixture.debugElement.query(By.css('.right-panel__search'));
    expect(catalogPage).toBeTruthy();
  });
});
