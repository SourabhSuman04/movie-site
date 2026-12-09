import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface QuickViewPayload {
  item: any;
  mediaType: 'movie' | 'tv';
  openTrailerImmediately?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class QuickViewService {
  private readonly activeSubject = new BehaviorSubject<QuickViewPayload | null>(null);
  readonly active$ = this.activeSubject.asObservable();

  open(item: any, mediaType: 'movie' | 'tv' = 'movie', openTrailerImmediately = false): void {
    const resolvedType: 'movie' | 'tv' =
      item?.media_type === 'tv' || (!item?.title && item?.name) || (item?.first_air_date && !item?.release_date)
        ? 'tv'
        : mediaType;

    this.activeSubject.next({
      item,
      mediaType: resolvedType,
      openTrailerImmediately,
    });
  }

  close(): void {
    this.activeSubject.next(null);
  }
}
