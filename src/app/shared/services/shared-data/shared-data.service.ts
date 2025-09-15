import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedDataService {
  private data: Subject<any> = new BehaviorSubject<any>('');

  get data$() {
    return this.data.asObservable();
  }

  setData(data: any) {
    this.data.next(data);
  }

  private errorStatus = new Subject<boolean>();

  setErrorStatus(hasError: boolean) {
    this.errorStatus.next(hasError);
  }

  getErrorStatusObservable(): Observable<boolean> {
    return this.errorStatus.asObservable();
  }
}
