import { ChangeDetectorRef, Component, Input, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { SelectionChangedEvent } from 'ag-grid-community';
import { ImportParamtersTemplateNameOptions } from 'src/app/modules/parameters/services/import-parameters-file.models';
import { ParametersService } from 'src/app/modules/parameters/services/parameters.service';
import { InputOption } from '@interfaces/general.interface';
import { DEVICE_TYPES } from '@constants/profiles.constants';

@Component({
  selector: 'cpm-profile-selection',
  templateUrl: './profile-selection.component.html',
  styleUrls: ['./profile-selection.component.scss']
})
export class ProfileSelectionComponent {
  @Input() form!: UntypedFormGroup;
  @Input() configurationIdList!: any[];
  public selectedImportTemplate: string = 'new';
  public templateNameOptions: ImportParamtersTemplateNameOptions[] = [];
  @Output() canParamSelectionChange = new EventEmitter<SelectionChangedEvent>();
  public deviceTypes: InputOption[] = [
    { label: 'PCM - Telematics', value: DEVICE_TYPES.PCM },
    { label: 'PCMF', value: DEVICE_TYPES.PCMF }
  ];

  constructor(public parametersService: ParametersService, private cd: ChangeDetectorRef) {}
}
