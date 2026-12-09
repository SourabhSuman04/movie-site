import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export interface WatchlistItem {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  overview?: string;
  media_type?: 'movie' | 'tv';
  addedAt: number;
}

const WATCHLIST_KEY = 'moviezhorizon_watchlist_v1';
const LEGACY_WATCHLIST_KEY = 'cinescope_watchlist_v1';
const REGION_KEY = 'moviezhorizon_region_v1';

@Injectable({
  providedIn: 'root',
})
export class WatchlistService {
  private readonly isBrowser: boolean;
  private readonly itemsSubject = new BehaviorSubject<WatchlistItem[]>([]);
  private readonly regionSubject = new BehaviorSubject<string>('US');

  readonly items$ = this.itemsSubject.asObservable();
  readonly region$ = this.regionSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      this.loadFromStorage();
    }
  }

  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(WATCHLIST_KEY) || localStorage.getItem(LEGACY_WATCHLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.itemsSubject.next(parsed);
        }
      }
      const savedRegion = localStorage.getItem(REGION_KEY);
      if (savedRegion) {
        this.regionSubject.next(savedRegion);
      }
    } catch {
      this.itemsSubject.next([]);
    }
  }

  private saveToStorage(items: WatchlistItem[]): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  getItems(): WatchlistItem[] {
    return this.itemsSubject.value;
  }

  getRegion(): string {
    return this.regionSubject.value;
  }

  setRegion(regionCode: string): void {
    this.regionSubject.next(regionCode);
    if (this.isBrowser) {
      try {
        localStorage.setItem(REGION_KEY, regionCode);
      } catch {
        // Ignore storage quota errors gracefully
      }
    }
  }

  resolveMediaType(item: any, fallback: 'movie' | 'tv' = 'movie'): 'movie' | 'tv' {
    if (item?.media_type === 'tv' || item?.media_type === 'movie') {
      return item.media_type;
    }
    if (item?.first_air_date && !item?.release_date) {
      return 'tv';
    }
    if (item?.name && !item?.title) {
      return 'tv';
    }
    return fallback;
  }

  isInWatchlist(id: number, mediaType?: 'movie' | 'tv'): boolean {
    return this.itemsSubject.value.some(
      (item) => item.id === id && (!mediaType || item.media_type === mediaType)
    );
  }

  toggle(item: any, mediaTypeHint: 'movie' | 'tv' = 'movie'): boolean {
    const mediaType = this.resolveMediaType(item, mediaTypeHint);
    if (this.isInWatchlist(item.id, mediaType)) {
      this.remove(item.id, mediaType);
      return false;
    }
    this.add(item, mediaType);
    return true;
  }

  add(item: any, mediaTypeHint: 'movie' | 'tv' = 'movie'): void {
    if (!item || !item.id) return;
    const mediaType = this.resolveMediaType(item, mediaTypeHint);
    if (this.isInWatchlist(item.id, mediaType)) return;

    const entry: WatchlistItem = {
      id: item.id,
      title: item.title,
      name: item.name,
      poster_path: item.poster_path ?? null,
      backdrop_path: item.backdrop_path ?? null,
      release_date: item.release_date,
      first_air_date: item.first_air_date,
      vote_average: item.vote_average,
      genre_ids: item.genre_ids,
      genres: item.genres,
      overview: item.overview,
      media_type: mediaType,
      addedAt: Date.now(),
    };

    const updated = [entry, ...this.itemsSubject.value];
    this.itemsSubject.next(updated);
    this.saveToStorage(updated);
  }

  remove(id: number, mediaType?: 'movie' | 'tv'): void {
    const updated = this.itemsSubject.value.filter(
      (item) => !(item.id === id && (!mediaType || item.media_type === mediaType))
    );
    this.itemsSubject.next(updated);
    this.saveToStorage(updated);
  }

  clear(): void {
    this.itemsSubject.next([]);
    this.saveToStorage([]);
  }
}
