import { Component, Inject, Input, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MoviesService } from '../movies.service';

@Component({
  selector: 'app-trending',
  templateUrl: './trending.component.html',
  styleUrl: './trending.component.css',
  standalone: false,
})
export class TrendingComponent implements OnInit {
  @Input() embedded = false;
  @Input() genreMap: Record<number, string> = {};

  movies: any[] = [];
  activeWindow: 'day' | 'week' = 'day';
  loading = true;
  readonly skeletons = Array.from({ length: 10 });
  private readonly isBrowser: boolean;

  constructor(
    private tmdbService: MoviesService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!Object.keys(this.genreMap).length) {
      this.genreMap = this.tmdbService.getDefaultGenreMap();
    }
    if (!this.isBrowser) return;
    if (!this.embedded) {
      this.loadGenres();
    }
    this.fetchMovie();
  }

  private loadGenres(): void {
    this.tmdbService.getMovieGenres().subscribe({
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

  fetchMovie(): void {
    this.loading = true;
    this.tmdbService.getTrendingMovieDetails().subscribe({
      next: (data) => {
        const raw: any[] = Array.isArray(data?.results) ? data.results : [];
        this.movies = raw.filter((item) => item.media_type !== 'person');
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  logVALUE(value: 'day' | 'week'): void {
    this.activeWindow = value;
    this.tmdbService.sendValue(value);
    this.fetchMovie();
  }
}
