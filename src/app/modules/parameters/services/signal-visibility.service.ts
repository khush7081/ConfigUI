import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SignalVisibilityService {
  private visibility: boolean = false;
  private signalVisibilitySource = new BehaviorSubject<boolean>(this.visibility);

  get signalVisibility(): Observable<boolean> {
    return this.signalVisibilitySource;
  }

  public toggleSignalVisibility(): void {
    if (this.visibility) {
      document.location.reload();
    }

    this.visibility = !this.visibility;
    this.signalVisibilitySource.next(this.visibility);
  }
}
