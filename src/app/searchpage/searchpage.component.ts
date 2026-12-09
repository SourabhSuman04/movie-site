import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { DEFAULT_MOVIE_GENRES, MoviesService } from '../movies.service';

@Component({
  selector: 'app-searchpage',
  templateUrl: './searchpage.component.html',
  styleUrl: './searchpage.component.css',
  standalone: false,
})
export class SearchpageComponent implements OnInit, OnDestroy {
  query = '';
  movies: any[] = [];
  filteredMovies: any[] = [];
  suggestions: any[] = [];
  showSuggestions = false;

  genres: any[] = [];
  genreMap: Record<number, string> = {};

  selectedGenre = '';
  selectedYear = '';
  selectedMinRating = 0;
  selectedLanguage = '';
  sortBy: 'popularity' | 'rating' | 'newest' = 'popularity';

  counter = 1;
  totalPages = 1;
  totalResults = 0;
  loading = false;

  readonly years: string[] = Array.from({ length: 30 }, (_, i) => String(2026 - i));
  readonly languages = [
    { code: '', label: 'All Languages' },
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'Hindi' },
    { code: 'ja', label: 'Japanese' },
    { code: 'ko', label: 'Korean' },
    { code: 'es', label: 'Spanish' },
    { code: 'fr', label: 'French' },
  ];
  readonly quickSearches = ['Inception', 'Dune', 'Interstellar', 'Spider-Man', 'Oppenheimer', 'The Dark Knight'];
  readonly skeletons = Array.from({ length: 10 });

  private readonly isBrowser: boolean;
  private readonly liveTerms = new Subject<string>();
  private readonly subs = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tmdbService: MoviesService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.genres = DEFAULT_MOVIE_GENRES;
    this.genreMap = this.tmdbService.getDefaultGenreMap();
    if (!this.isBrowser) return;

    this.loadGenres();

    this.subs.add(
      this.route.queryParams.subscribe((params) => {
        this.query = params['query'] || '';
        this.counter = 1;
        this.showSuggestions = false;
        this.executeSearch();
      })
    );

    this.subs.add(
      this.liveTerms
        .pipe(
          debounceTime(260),
          distinctUntilChanged(),
          switchMap((term) => {
            const clean = term.trim();
            if (clean.length < 2) {
              return of({ results: [] });
            }
            return this.tmdbService.searchMovies(clean).pipe(
              catchError(() => of({ results: [] }))
            );
          })
        )
        .subscribe((res) => {
          const list: any[] = Array.isArray(res?.results) ? res.results : [];
          this.suggestions = list.slice(0, 6);
        })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private loadGenres(): void {
    this.tmdbService.getMovieGenres().subscribe({
      next: (res) => {
        const list: any[] = Array.isArray(res?.genres) ? res.genres : [];
        if (list.length) {
          this.genres = list;
          const map: Record<number, string> = { ...this.genreMap };
          for (const g of list) {
            map[g.id] = g.name;
          }
          this.genreMap = map;
        }
      },
      error: () => {
        // Keep DEFAULT_MOVIE_GENRES fallback
      },
    });
  }

  onInputChange(val: string): void {
    this.query = val;
    this.showSuggestions = val.trim().length >= 2;
    this.liveTerms.next(val);
  }

  submitSearch(customQuery?: string): void {
    if (customQuery !== undefined) {
      this.query = customQuery;
    }
    this.showSuggestions = false;
    this.counter = 1;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.query.trim() ? { query: this.query.trim() } : {},
    });
    this.executeSearch();
  }

  selectSuggestion(movie: any): void {
    this.showSuggestions = false;
    this.router.navigate(['/movies', movie.id]);
  }

  hasActiveFilters(): boolean {
    return Boolean(this.selectedGenre || this.selectedYear || this.selectedMinRating > 0 || this.selectedLanguage);
  }

  executeSearch(): void {
    const cleanQuery = this.query.trim();
    if (!cleanQuery && !this.hasActiveFilters()) {
      this.movies = [];
      this.filteredMovies = [];
      this.totalResults = 0;
      this.totalPages = 1;
      this.loading = false;
      return;
    }

    this.loading = true;
    if (cleanQuery) {
      this.fetchSearchResults();
    } else {
      this.fetchDiscoverResults();
    }
  }

  fetchSearchResults(): void {
    this.tmdbService.searchMoviesPaged(this.query.trim(), this.counter).subscribe({
      next: (data) => {
        this.movies = Array.isArray(data?.results) ? data.results : [];
        this.totalPages = Math.min(data?.total_pages || 1, 500);
        this.totalResults = data?.total_results || this.movies.length;
        this.applyClientFiltersAndSort();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  private fetchDiscoverResults(): void {
    const sortMap: Record<string, string> = {
      popularity: 'popularity.desc',
      rating: 'vote_average.desc',
      newest: 'primary_release_date.desc',
    };

    this.tmdbService
      .discoverMovies({
        page: this.counter,
        with_genres: this.selectedGenre || undefined,
        primary_release_year: this.selectedYear || undefined,
        'vote_average.gte': this.selectedMinRating || undefined,
        with_original_language: this.selectedLanguage || undefined,
        sort_by: sortMap[this.sortBy] || 'popularity.desc',
      })
      .subscribe({
        next: (data) => {
          this.movies = Array.isArray(data?.results) ? data.results : [];
          this.filteredMovies = [...this.movies];
          this.totalPages = Math.min(data?.total_pages || 1, 500);
          this.totalResults = data?.total_results || this.movies.length;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  onFiltersChanged(): void {
    this.counter = 1;
    if (this.query.trim()) {
      this.applyClientFiltersAndSort();
    } else {
      this.executeSearch();
    }
  }

  private applyClientFiltersAndSort(): void {
    let list = [...this.movies];

    if (this.selectedGenre) {
      const gid = Number(this.selectedGenre);
      list = list.filter((m) => Array.isArray(m.genre_ids) && m.genre_ids.includes(gid));
    }
    if (this.selectedYear) {
      list = list.filter((m) => String(m.release_date || '').startsWith(this.selectedYear));
    }
    if (this.selectedMinRating > 0) {
      list = list.filter((m) => Number(m.vote_average || 0) >= this.selectedMinRating);
    }
    if (this.selectedLanguage) {
      list = list.filter((m) => m.original_language === this.selectedLanguage);
    }

    if (this.sortBy === 'popularity') {
      list.sort((a, b) => Number(b.popularity || 0) - Number(a.popularity || 0));
    } else if (this.sortBy === 'rating') {
      list.sort((a, b) => Number(b.vote_average || 0) - Number(a.vote_average || 0));
    } else if (this.sortBy === 'newest') {
      list.sort((a, b) => String(b.release_date || '').localeCompare(String(a.release_date || '')));
    }

    this.filteredMovies = list;
  }

  clearFilters(): void {
    this.selectedGenre = '';
    this.selectedYear = '';
    this.selectedMinRating = 0;
    this.selectedLanguage = '';
    this.sortBy = 'popularity';
    this.counter = 1;
    this.executeSearch();
  }

  increment(): void {
    if (this.counter < this.totalPages) {
      this.counter++;
      this.executeSearch();
      if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  decrement(): void {
    if (this.counter > 1) {
      this.counter--;
      this.executeSearch();
      if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
