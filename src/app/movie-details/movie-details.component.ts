import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { MoviesService } from '../movies.service';
import { WatchlistService } from '../services/watchlist.service';

@Component({
  selector: 'app-movie-details',
  templateUrl: './movie-details.component.html',
  styleUrl: './movie-details.component.css',
  standalone: false,
})
export class MovieDetailsComponent implements OnInit, OnDestroy {
  movies: any = null;
  similarMovies: any[] = [];
  movieReviews: any[] = [];
  movieVideos: any[] = [];
  movieId = 0;
  credits: any[] = [];
  crewHighlights: any[] = [];
  images: any[] = [];
  watchProvidersAll: Record<string, any> = {};
  selectedRegion = 'US';
  availableRegions: string[] = [];

  officialTrailer: any = null;
  selectedVideo: any = null;
  selectedVideoUrl: SafeResourceUrl | null = null;
  lightboxImage: string | null = null;

  loading = true;
  error = false;
  showFullOverview = false;
  expandedReviews: Record<string, boolean> = {};
  shareFeedback = '';

  private readonly isBrowser: boolean;
  private readonly subs = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MoviesService,
    private sanitizer: DomSanitizer,
    public watchlistService: WatchlistService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.movieId = Number(this.route.snapshot.params['id'] || 0);
  }

  ngOnInit(): void {
    this.subs.add(
      this.watchlistService.region$.subscribe((r) => {
        this.selectedRegion = r;
      })
    );

    this.subs.add(
      this.route.paramMap.subscribe((params) => {
        const id = Number(params.get('id'));
        if (id && this.isBrowser) {
          this.movieId = id;
          this.resetState();
          this.loadAll();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private resetState(): void {
    this.movies = null;
    this.similarMovies = [];
    this.movieReviews = [];
    this.movieVideos = [];
    this.credits = [];
    this.crewHighlights = [];
    this.images = [];
    this.watchProvidersAll = {};
    this.availableRegions = [];
    this.officialTrailer = null;
    this.selectedVideo = null;
    this.selectedVideoUrl = null;
    this.lightboxImage = null;
    this.showFullOverview = false;
    this.loading = true;
    this.error = false;
  }

  private loadAll(): void {
    this.fetchMovieDetails();
    this.fetchSimilarMovies();
    this.fetchMovieDetailsCredits();
    this.fetchMovieReviews();
    this.fetchMovieVideos();
    this.fetchWatchProviders();
    this.fetchImages();
  }

  fetchMovieDetails(): void {
    this.movieService.getMovieDetails(this.movieId).subscribe({
      next: (data) => {
        this.movies = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      },
    });
  }

  fetchSimilarMovies(): void {
    this.movieService.getSimilarMovies(this.movieId).subscribe({
      next: (data) => {
        this.similarMovies = Array.isArray(data?.results) ? data.results : [];
      },
      error: () => {},
    });
  }

  fetchMovieDetailsCredits(): void {
    this.movieService.getMovieDetailsCredits(this.movieId).subscribe({
      next: (data) => {
        this.credits = Array.isArray(data?.cast) ? data.cast.slice(0, 20) : [];
        const crew: any[] = Array.isArray(data?.crew) ? data.crew : [];
        this.crewHighlights = crew
          .filter((c) => ['Director', 'Screenplay', 'Writer', 'Producer'].includes(c.job))
          .slice(0, 4);
      },
      error: () => {},
    });
  }

  fetchMovieReviews(): void {
    this.movieService.getMovieReviews(this.movieId).subscribe({
      next: (data) => {
        this.movieReviews = Array.isArray(data?.results) ? data.results.slice(0, 5) : [];
      },
      error: () => {},
    });
  }

  fetchMovieVideos(): void {
    this.movieService.getMovieVideos(this.movieId).subscribe({
      next: (data) => {
        const list: any[] = Array.isArray(data?.results) ? data.results : [];
        this.movieVideos = list.filter((v) => v.site === 'YouTube').slice(0, 8);
        this.findOfficialTrailer();
      },
      error: () => {},
    });
  }

  fetchWatchProviders(): void {
    this.movieService.getMovieWatchProviders(this.movieId).subscribe({
      next: (data) => {
        const results: Record<string, any> = data?.results || {};
        this.watchProvidersAll = results;
        this.availableRegions = Object.keys(results).sort();
        if (!results[this.selectedRegion] && this.availableRegions.length > 0) {
          if (results['US']) this.selectedRegion = 'US';
          else if (results['IN']) this.selectedRegion = 'IN';
          else this.selectedRegion = this.availableRegions[0];
        }
      },
      error: () => {},
    });
  }

  fetchImages(): void {
    this.movieService.getMovieImages(this.movieId).subscribe({
      next: (data) => {
        const backdrops: any[] = Array.isArray(data?.backdrops) ? data.backdrops : [];
        this.images = backdrops.slice(0, 12);
      },
      error: () => {},
    });
  }

  findOfficialTrailer(): void {
    if (!Array.isArray(this.movieVideos) || !this.movieVideos.length) return;
    this.officialTrailer =
      this.movieVideos.find((v) => v.type === 'Trailer' && v.official) ||
      this.movieVideos.find((v) => v.type === 'Trailer') ||
      this.movieVideos[0];

    if (this.officialTrailer) {
      this.selectVideo(this.officialTrailer);
    }
  }

  selectVideo(video: any): void {
    this.selectedVideo = video;
    this.selectedVideoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube.com/embed/${video.key}?rel=0`
    );
  }

  getSafeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  get currentRegionProviders(): any {
    return this.watchProvidersAll[this.selectedRegion] || null;
  }

  get formattedRuntime(): string {
    const mins = this.movies?.runtime;
    if (!mins) return 'N/A';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  get isSaved(): boolean {
    return this.movies?.id ? this.watchlistService.isInWatchlist(this.movies.id, 'movie') : false;
  }

  toggleWatchlist(): void {
    if (!this.movies) return;
    this.watchlistService.toggle(this.movies, 'movie');
  }

  scrollToSection(id: string): void {
    if (!this.isBrowser) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async shareTitle(): Promise<void> {
    if (!this.isBrowser || !this.movies) return;
    const url = window.location.href;
    const title = this.movies.title || 'Check out this movie on MoviezHorizon';
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        this.shareFeedback = 'Link copied!';
        setTimeout(() => (this.shareFeedback = ''), 2500);
      }
    } catch {
      // Ignore cancelled share
    }
  }

  toggleReview(id: string): void {
    this.expandedReviews[id] = !this.expandedReviews[id];
  }

  onRegionChange(region: string): void {
    this.selectedRegion = region;
    this.watchlistService.setRegion(region);
  }

  navigateToSimilarMovies(): void {
    this.router.navigate(['/movie', 'popular']);
  }

  getGenres(data: any[]): string {
    return data?.map((genre) => genre.name).join(', ') || '';
  }
}
