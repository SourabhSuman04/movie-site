import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MoviesService } from '../movies.service';

@Component({
  selector: 'app-traler',
  templateUrl: './traler.component.html',
  styleUrl: './traler.component.css',
  standalone: false,
})
export class TralerComponent implements OnInit {
  movies: any[] = [];
  movieVideos: any[] = [];
  isModalOpen = false;
  officialTrailer: any;
  selectedMovieId: string | undefined;
  movieid: any;
  sanitizedTrailerUrl: SafeResourceUrl | null = null;
  activeTab: 'movies' | 'tv' = 'movies';
  activeTrailerTitle = '';
  loading = true;
  trailerError = '';
  backgroundImage = '';

  readonly skeletons = Array.from({ length: 6 });
  private readonly isBrowser: boolean;

  constructor(
    private tmdbService: MoviesService,
    private sanitizer: DomSanitizer,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.fetchMovie();
  }

  updateBackground(backdropPath: string): void {
    if (backdropPath) {
      this.backgroundImage = `https://image.tmdb.org/t/p/w1280${backdropPath}`;
    }
  }

  resetBackground(): void {
    if (this.movies[0]?.backdrop_path) {
      this.backgroundImage = `https://image.tmdb.org/t/p/w1280${this.movies[0].backdrop_path}`;
    }
  }

  fetchMovie(): void {
    this.activeTab = 'movies';
    this.loading = true;
    this.tmdbService.getMovies('now_playing', 1).subscribe({
      next: (data) => {
        const list: any[] = Array.isArray(data?.results) ? data.results : [];
        this.movies = list.filter((m) => m.backdrop_path);
        if (this.movies[0]?.backdrop_path) {
          this.backgroundImage = `https://image.tmdb.org/t/p/w1280${this.movies[0].backdrop_path}`;
        }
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
        const list: any[] = Array.isArray(data?.results) ? data.results : [];
        this.movies = list.filter((m) => m.backdrop_path);
        if (this.movies[0]?.backdrop_path) {
          this.backgroundImage = `https://image.tmdb.org/t/p/w1280${this.movies[0].backdrop_path}`;
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  openMediaTrailer(movie: any): void {
    this.activeTrailerTitle = movie?.title || movie?.name || 'Official Trailer';
    this.trailerError = '';
    const isTv = this.activeTab === 'tv' || (!movie?.title && movie?.name);
    if (isTv) {
      this.openTVTrailerModal(movie.id);
    } else {
      this.openTrailerModal(movie.id);
    }
  }

  private pickBestTrailer(videos: any[]): any {
    if (!Array.isArray(videos)) return null;
    return (
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube' && v.type === 'Teaser') ||
      videos.find((v) => v.site === 'YouTube')
    );
  }

  openTrailerModal(movieId: any): void {
    this.tmdbService.getMovieVideos(movieId).subscribe({
      next: (data) => {
        this.movieVideos = Array.isArray(data?.results) ? data.results : [];
        const trailer = this.pickBestTrailer(this.movieVideos);
        if (trailer?.key) {
          this.officialTrailer = trailer;
          this.sanitizedTrailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`
          );
          this.isModalOpen = true;
        } else {
          this.trailerError = 'No YouTube trailer available for this title.';
          this.isModalOpen = true;
        }
      },
      error: () => {
        this.trailerError = 'Unable to load trailer right now.';
        this.isModalOpen = true;
      },
    });
  }

  openTVTrailerModal(movieId: any): void {
    this.tmdbService.getTvVideos(movieId).subscribe({
      next: (data) => {
        this.movieVideos = Array.isArray(data?.results) ? data.results : [];
        const trailer = this.pickBestTrailer(this.movieVideos);
        if (trailer?.key) {
          this.officialTrailer = trailer;
          this.sanitizedTrailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`
          );
          this.isModalOpen = true;
        } else {
          this.trailerError = 'No YouTube trailer available for this series.';
          this.isModalOpen = true;
        }
      },
      error: () => {
        this.trailerError = 'Unable to load trailer right now.';
        this.isModalOpen = true;
      },
    });
  }

  closeTrailerModal(): void {
    this.isModalOpen = false;
    this.sanitizedTrailerUrl = null;
    this.trailerError = '';
  }
}
