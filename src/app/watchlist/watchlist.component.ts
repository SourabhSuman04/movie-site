import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subscription } from 'rxjs';
import { MoviesService } from '../movies.service';
import { WatchlistItem, WatchlistService } from '../services/watchlist.service';

@Component({
  selector: 'app-watchlist',
  templateUrl: './watchlist.component.html',
  standalone: false,
})
export class WatchlistComponent implements OnInit, OnDestroy {
  items: WatchlistItem[] = [];
  filterType: 'all' | 'movie' | 'tv' = 'all';
  genreMap: Record<number, string> = {};

  private readonly isBrowser: boolean;
  private readonly subs = new Subscription();

  constructor(
    public watchlistService: WatchlistService,
    private moviesService: MoviesService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.genreMap = this.moviesService.getDefaultGenreMap();

    this.subs.add(
      this.watchlistService.items$.subscribe((list) => {
        this.items = list;
      })
    );

    if (!this.isBrowser) return;

    this.moviesService.getMovieGenres().subscribe({
      next: (res) => {
        const list: any[] = Array.isArray(res?.genres) ? res.genres : [];
        const map: Record<number, string> = { ...this.genreMap };
        for (const g of list) map[g.id] = g.name;
        this.genreMap = map;
      },
      error: () => {
        // Keep default genre map fallback
      },
    });
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  get filteredItems(): WatchlistItem[] {
    if (this.filterType === 'all') return this.items;
    return this.items.filter((i) => (i.media_type || 'movie') === this.filterType);
  }

  clearAll(): void {
    this.watchlistService.clear();
  }
}
