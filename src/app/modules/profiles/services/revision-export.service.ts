import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, EMPTY } from 'rxjs';
import { finalize, tap, expand, reduce, map } from 'rxjs/operators';

import { Revision, RevisionResponse } from './profiles.model';
import { ProfilesService } from './profiles.service';

@Injectable()
export class RevisionExportService {
  private revisionsLoadedData$ = new BehaviorSubject<boolean>(true);
  private revisionsData$ = new BehaviorSubject<Revision[]>([]);

  public revisionsLoaded$: Observable<boolean> = this.revisionsLoadedData$.asObservable();
  public revisions$: Observable<Revision[]> = this.revisionsData$.asObservable();

  constructor(private profilesService: ProfilesService) {}

  public getConfigRevisions(configId: string) {
    this.revisionsLoadedData$.next(false);
    this.revisionsData$.next([]);

    return this.profilesService.getConfigurationRevisions(configId).pipe(
      tap(data => {
        this.revisionsData$.next(data.items);
      }),
      finalize(() => this.revisionsLoadedData$.next(true))
    );
  }

  public getAllRevisionsbyId(configId: string) {
    this.revisionsLoadedData$.next(false);
    this.revisionsData$.next([]);
    let currentPage = 0;
    const pageSize = 10;

    const fetchPage = (page: number): Observable<RevisionResponse> => {
      return this.profilesService.getConfigurationRevisions(configId, page).pipe(
        tap(data => {
          const currentData = this.revisionsData$.value;
          this.revisionsData$.next([...currentData, ...data.items]);
        })
      );
    };

    return fetchPage(currentPage).pipe(
      expand(data => {
        if (data.items.length === pageSize) {
          currentPage++;
          return fetchPage(currentPage);
        } else {
          return EMPTY;
        }
      }),
      reduce<RevisionResponse, Revision[]>((allItems, data) => [...allItems, ...data.items], []),
      map(items => ({
        items,
        totalRecords: items.length
      })),
      finalize(() => this.revisionsLoadedData$.next(true))
    );
  }
}
