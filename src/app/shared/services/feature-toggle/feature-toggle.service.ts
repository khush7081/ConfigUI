import { Injectable } from '@angular/core';
import { toggleOff } from 'src/app/utils/utils';

@Injectable({
  providedIn: 'root'
})
export class FeatureToggleService {
  toggleOff(type: string, featureName: string) {
    return toggleOff(type, featureName);
  }
}
