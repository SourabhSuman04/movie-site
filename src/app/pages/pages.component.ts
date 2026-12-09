import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { MoviesService } from '../movies.service';

@Component({
  selector: 'app-pages',
  templateUrl: './pages.component.html',
  styleUrl: './pages.component.css',
  standalone: false,
})
export class PagesComponent implements OnInit, OnDestroy {
  movies: any[] = [];
  tv: any[] = [];
  category = '';
  isMovieRoute = true;
  counter = 1;
  totalPages = 1;
  loading = true;
  genreMap: Record<number, string> = {};
  readonly skeletons = Array.from({ length: 12 });

  private readonly isBrowser: boolean;
  private readonly subs = new Subscription();

  private readonly categoryLabels: Record<string, { title: string; subtitle: string }> = {
    popular: { title: 'Popular', subtitle: 'Most watched titles trending worldwide' },
    now_playing: { title: 'Now Playing', subtitle: 'Currently screening in theaters' },
    upcoming: { title: 'Upcoming Releases', subtitle: 'Anticipated premieres arriving soon' },
    top_rated: { title: 'Top Rated', subtitle: 'Highest rated by audiences and critics' },
    airing_today: { title: 'Airing Today', subtitle: 'Fresh television episodes airing today' },
    on_the_air: { title: 'On The Air', subtitle: 'Currently running series episodes' },
  };

  constructor(
    private tmdbService: MoviesService,
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.genreMap = this.tmdbService.getDefaultGenreMap();

    this.subs.add(
      this.route.url.subscribe((segments) => {
        const first = segments[0]?.path || 'movie';
        this.isMovieRoute = first === 'movie';
      })
    );

    if (!this.isBrowser) return;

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

    this.subs.add(
      this.route.params.subscribe((params) => {
        this.category = params['category'] || 'popular';
        this.counter = 1;
        this.loadCurrentPage();
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  get headingTitle(): string {
    const info = this.categoryLabels[this.category];
    const kind = this.isMovieRoute ? 'Movies' : 'TV Shows';
    return info ? `${info.title} ${kind}` : `${this.category} ${kind}`;
  }

  get headingSubtitle(): string {
    return this.categoryLabels[this.category]?.subtitle || 'Curated OTT catalog';
  }

  get bannerBackdrop(): string {
    const firstWithBackdrop = this.movies.find((m) => m.backdrop_path);
    return firstWithBackdrop?.backdrop_path
      ? `https://image.tmdb.org/t/p/original${firstWithBackdrop.backdrop_path}`
      : '';
  }

  loadCurrentPage(): void {
    this.loading = true;
    if (this.isMovieRoute) {
      this.fetchMovies();
    } else {
      this.fetchTV();
    }
  }

  fetchMovies(): void {
    this.tmdbService.getMovies(this.category, this.counter).subscribe({
      next: (response: any) => {
        this.movies = Array.isArray(response?.results) ? response.results : [];
        this.totalPages = Math.min(response?.total_pages || 1, 500);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  fetchTV(): void {
    this.tmdbService.getTV(this.category, this.counter).subscribe({
      next: (response: any) => {
        this.movies = Array.isArray(response?.results) ? response.results : [];
        this.totalPages = Math.min(response?.total_pages || 1, 500);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  increment(): void {
    if (this.counter < this.totalPages) {
      this.counter++;
      this.logVALUE();
      if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  decrement(): void {
    if (this.counter > 1) {
      this.counter--;
      this.logVALUE();
      if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  logVALUE(): void {
    this.loadCurrentPage();
  }

  isMovieCategory(category: string): boolean {
    const movieCategories = ['popular', 'now_playing', 'upcoming', 'top_rated'];
    return movieCategories.includes(category) && this.isMovieRoute;
  }
}
