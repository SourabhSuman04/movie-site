import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DEFAULT_MOVIE_GENRES, MoviesService } from '../movies.service';

@Component({
  selector: 'app-genres',
  templateUrl: './genres.component.html',
  standalone: false,
})
export class GenresComponent implements OnInit, OnDestroy {
  genres: any[] = [];
  genreMap: Record<number, string> = {};
  selectedGenreId: number | null = null;
  movies: any[] = [];
  sortBy = 'popularity.desc';
  page = 1;
  totalPages = 1;
  loading = true;
  readonly skeletons = Array.from({ length: 12 });

  private readonly isBrowser: boolean;
  private readonly subs = new Subscription();

  constructor(
    private moviesService: MoviesService,
    private route: ActivatedRoute,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.genres = DEFAULT_MOVIE_GENRES;
    this.genreMap = this.moviesService.getDefaultGenreMap();
    if (!this.isBrowser) return;

    this.loadGenres();
    this.subs.add(
      this.route.paramMap.subscribe((params) => {
        const idParam = params.get('id');
        this.selectedGenreId = idParam ? Number(idParam) : null;
        this.page = 1;
        this.fetchGenreMovies();
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private loadGenres(): void {
    this.moviesService.getMovieGenres().subscribe({
      next: (res) => {
        const list: any[] = Array.isArray(res?.genres) ? res.genres : [];
        if (list.length) {
          this.genres = list;
          const map: Record<number, string> = { ...this.genreMap };
          for (const g of list) map[g.id] = g.name;
          this.genreMap = map;
        }
      },
      error: () => {
        // Keep DEFAULT_MOVIE_GENRES fallback
      },
    });
  }

  get selectedGenreName(): string {
    if (!this.selectedGenreId) return 'All Genres';
    return this.genreMap[this.selectedGenreId] || 'Genre Discovery';
  }

  get bannerBackdrop(): string {
    const first = this.movies.find((m) => m.backdrop_path);
    return first?.backdrop_path ? `https://image.tmdb.org/t/p/original${first.backdrop_path}` : '';
  }

  selectGenre(genreId: number | null): void {
    if (genreId === null) {
      this.router.navigate(['/genres']);
    } else {
      this.router.navigate(['/genres', genreId]);
    }
  }

  onSortChange(): void {
    this.page = 1;
    this.fetchGenreMovies();
  }

  fetchGenreMovies(): void {
    this.loading = true;
    this.moviesService
      .discoverMovies({
        page: this.page,
        with_genres: this.selectedGenreId ? String(this.selectedGenreId) : undefined,
        sort_by: this.sortBy,
        'vote_average.gte': this.sortBy === 'vote_average.desc' ? 6.5 : undefined,
      })
      .subscribe({
        next: (res) => {
          this.movies = Array.isArray(res?.results) ? res.results : [];
          this.totalPages = Math.min(res?.total_pages || 1, 500);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  prevPage(): void {
    if (this.page > 1) {
      this.page--;
      this.fetchGenreMovies();
      if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
      this.fetchGenreMovies();
      if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
