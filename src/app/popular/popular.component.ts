import { Component, Inject, Input, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MoviesService } from '../movies.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-popular',
  templateUrl: './popular.component.html',
  styleUrl: './popular.component.css',
  standalone: false,
})
export class PopularComponent implements OnInit {
  @Input() embedded = false;
  @Input() genreMap: Record<number, string> = {};

  movies: any[] = [];
  activeTab: 'movies' | 'tv' | 'top_rated' | 'upcoming' = 'movies';
  loading = true;
  readonly skeletons = Array.from({ length: 10 });
  private readonly isBrowser: boolean;

  constructor(
    private tmdbService: MoviesService,
    private router: Router,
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
    this.fetchMovie();
  }

  fetchMovie(): void {
    this.activeTab = 'movies';
    this.loading = true;
    this.tmdbService.getPopularMovieDetails().subscribe({
      next: (data) => {
        this.movies = Array.isArray(data?.results) ? data.results : [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  fetchTV(): void {
    this.activeTab = 'tv';
    this.loading = true;
    this.tmdbService.getTVDetails().subscribe({
      next: (data) => {
        this.movies = Array.isArray(data?.results) ? data.results : [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  fetchTopRated(): void {
    this.activeTab = 'top_rated';
    this.loading = true;
    this.tmdbService.getMovies('top_rated', 1).subscribe({
      next: (data) => {
        this.movies = Array.isArray(data?.results) ? data.results : [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  fetchUpcoming(): void {
    this.activeTab = 'upcoming';
    this.loading = true;
    this.tmdbService.getMovies('upcoming', 1).subscribe({
      next: (data) => {
        this.movies = Array.isArray(data?.results) ? data.results : [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  viewMovieDetails(movieId: number): void {
    this.router.navigate(['/movies', movieId]);
  }
}
