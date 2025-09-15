import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivateCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ProfileStatusCellRendererComponent } from './profile-status-cell-renderer.component';
import { REVISION_STATUS } from '@constants/profiles.constants';

describe('ProfileStatusCellRendererComponent', () => {
  let component: ProfileStatusCellRendererComponent;
  let fixture: ComponentFixture<ProfileStatusCellRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProfileStatusCellRendererComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProfileStatusCellRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return false for refresh', () => {
    expect(component.refresh()).toBeTruthy();
    fixture.detectChanges();
  });

  it('should set params on init', () => {
    component.agInit(<ActivateCellRendererParams>{ value: { status: REVISION_STATUS.active } });
    expect(component.artifact?.status).toBe('Active');
  });

  it('should return "Contains changes" when artifact.wasModifiedContent is truthy', () => {
    component.agInit(<ActivateCellRendererParams>{
      value: { status: REVISION_STATUS.active, wasModifiedContent: true }
    });

    expect(component.tooltipMessage).toBe('Contains changes');
  });

  it('should return a message with total and processed entities when artifact.status is pending', () => {
    component.agInit(<ActivateCellRendererParams>{
      value: { status: REVISION_STATUS.pending },
      data: { version: 5, totalEntities: 1, processedVins: 1, processingVins: 1, archivedVins: 1, remarks: 'test' }
    });

    expect(component.tooltipMessage).toBe(`test
      Total Entities: 1 
      Inprocessing Entities: 1
      Processed Entities: 1
      Archived Entities: 1`);
  });
});
