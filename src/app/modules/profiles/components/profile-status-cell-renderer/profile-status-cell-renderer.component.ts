import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivateCellRendererParams } from '@interfaces/cell-renderer.interface';
import { ICellRendererAngularComp } from 'ag-grid-angular';

import { Artifact } from '../../services/profiles.model';
import { DEVICE_TYPES, REVISION_STATUS } from '@constants/profiles.constants';

@Component({
  selector: 'cpm-profile-status-cell-renderer',
  templateUrl: 'profile-status-cell-renderer.component.html',
  styleUrls: ['./profile-status-cell-renderer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileStatusCellRendererComponent implements ICellRendererAngularComp {
  private params!: ActivateCellRendererParams;

  public artifact?: Artifact;

  get tooltipMessage() {
    const { artifact, params } = this;
    const { wasModifiedContent, status, profileId } = artifact || {};
    const { totalEntities, processedVins, processingVins, archivedVins, remarks, deviceType } = params?.data || {};

    const profileIdForPCM = [DEVICE_TYPES.PCM, DEVICE_TYPES.PCMF].includes(deviceType)
      ? 'Profile Id: ' + profileId + '\n'
      : '';

    if (wasModifiedContent && status !== REVISION_STATUS.pending) {
      return `${profileIdForPCM}Contains changes`;
    } else if (status === REVISION_STATUS.pending) {
      return `${profileIdForPCM}${remarks}
      Total Entities: ${totalEntities} 
      Inprocessing Entities: ${processingVins}
      Processed Entities: ${processedVins}
      Archived Entities: ${archivedVins}`;
    } else {
      return `${profileIdForPCM}`;
    }
  }

  agInit(params: ActivateCellRendererParams): void {
    this.params = params;
    this.artifact = params.value;
  }

  public refresh(): boolean {
    return true;
  }
}
