import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { MoviesService } from '../movies.service';
import { QuickViewService } from '../services/quick-view.service';
import { WatchlistService } from '../services/watchlist.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  standalone: false,
})
export class HeaderComponent implements OnInit, OnDestroy {
  search = '';
  slides: any[] = [];
  activeIndex = 0;
  loading = true;
  isPaused = false;
  genreMap: Record<number, string> = {};

  private readonly isBrowser: boolean;
  private autoSlideTimer: any = null;
  private detailsCache: Record<string, any> = {};

  constructor(
    private tmdbService: MoviesService,
    private router: Router,
    private quickViewService: QuickViewService,
    public watchlistService: WatchlistService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.genreMap = this.tmdbService.getDefaultGenreMap();
    if (!this.isBrowser) return;
    this.loadGenres();
    this.loadHeroSlides();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  private loadGenres(): void {
    this.tmdbService.getMovieGenres().subscribe({
      next: (res) => {
        const list: any[] = Array.isArray(res?.genres) ? res.genres : [];
        const map: Record<number, string> = { ...this.genreMap };
        for (const g of list) {
          map[g.id] = g.name;
        }
        this.genreMap = map;
      },
      error: () => {
        // Keep default genre map fallback
      },
    });
  }

  private loadHeroSlides(): void {
    this.loading = true;
    this.tmdbService.getTrendingMovieDetails(1).subscribe({
      next: (res) => {
        const raw: any[] = Array.isArray(res?.results) ? res.results : [];
        this.slides = raw
          .filter((item) => item.backdrop_path && item.media_type !== 'person')
          .slice(0, 6);
        this.loading = false;
        if (this.slides.length > 0) {
          this.enrichSlide(0);
          this.startAutoSlide();
        }
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  private enrichSlide(index: number): void {
    const slide = this.slides[index];
    if (!slide) return;
    const type = this.watchlistService.resolveMediaType(slide, 'movie');
    const key = `${type}-${slide.id}`;
    if (this.detailsCache[key]) {
      this.slides[index] = { ...slide, ...this.detailsCache[key] };
      return;
    }

    const req$ =
      type === 'tv'
        ? this.tmdbService.gewtTvFulldetails(slide.id)
        : this.tmdbService.getMovieDetails(slide.id);

    req$.subscribe({
      next: (full) => {
        this.detailsCache[key] = full;
        if (this.slides[index]?.id === slide.id) {
          this.slides[index] = { ...this.slides[index], ...full };
        }
      },
      error: () => {
        // Keep base trending slide details on error
      },
    });
  }

  private startAutoSlide(): void {
    if (!this.isBrowser || this.slides.length <= 1) return;
    this.stopAutoSlide();
    this.autoSlideTimer = setInterval(() => {
      if (!this.isPaused) {
        this.nextSlide();
      }
    }, 7000);
  }

  private stopAutoSlide(): void {
    if (this.autoSlideTimer) {
      clearInterval(this.autoSlideTimer);
      this.autoSlideTimer = null;
    }
  }

  get currentSlide(): any {
    return this.slides[this.activeIndex] || null;
  }

  get currentMediaType(): 'movie' | 'tv' {
    return this.watchlistService.resolveMediaType(this.currentSlide, 'movie');
  }

  get currentTitle(): string {
    return this.currentSlide?.title || this.currentSlide?.name || '';
  }

  get currentYear(): string {
    const d = this.currentSlide?.release_date || this.currentSlide?.first_air_date;
    return d ? String(d).slice(0, 4) : '';
  }

  get currentRuntime(): string {
    const mins = this.currentSlide?.runtime || this.currentSlide?.episode_run_time?.[0];
    if (!mins || typeof mins !== 'number') return '';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  get currentGenres(): string[] {
    if (Array.isArray(this.currentSlide?.genres) && this.currentSlide.genres.length) {
      return this.currentSlide.genres.slice(0, 3).map((g: any) => g.name);
    }
    if (Array.isArray(this.currentSlide?.genre_ids)) {
      return this.currentSlide.genre_ids
        .map((id: number) => this.genreMap[id])
        .filter((n: string | undefined): n is string => Boolean(n))
        .slice(0, 3);
    }
    return [];
  }

  get isCurrentSaved(): boolean {
    if (!this.currentSlide?.id) return false;
    return this.watchlistService.isInWatchlist(this.currentSlide.id, this.currentMediaType);
  }

  goToSlide(index: number): void {
    if (index < 0 || index >= this.slides.length) return;
    this.activeIndex = index;
    this.enrichSlide(index);
  }

  prevSlide(): void {
    if (!this.slides.length) return;
    const prev = (this.activeIndex - 1 + this.slides.length) % this.slides.length;
    this.goToSlide(prev);
  }

  nextSlide(): void {
    if (!this.slides.length) return;
    const next = (this.activeIndex + 1) % this.slides.length;
    this.goToSlide(next);
  }

  watchTrailer(): void {
    if (!this.currentSlide) return;
    this.quickViewService.open(this.currentSlide, this.currentMediaType, true);
  }

  viewDetails(): void {
    if (!this.currentSlide?.id) return;
    this.router.navigate([this.currentMediaType === 'tv' ? '/tvs' : '/movies', this.currentSlide.id]);
  }

  toggleWatchlist(): void {
    if (!this.currentSlide) return;
    this.watchlistService.toggle(this.currentSlide, this.currentMediaType);
  }

  handleClick(): void {
    if (this.search.trim()) {
      this.router.navigate(['/search'], { queryParams: { query: this.search } });
    }
  }
}
