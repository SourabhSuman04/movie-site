import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { MoviesService } from '../../movies.service';
import { QuickViewPayload, QuickViewService } from '../../services/quick-view.service';
import { WatchlistService } from '../../services/watchlist.service';

@Component({
  selector: 'app-quick-view-modal',
  templateUrl: './quick-view-modal.component.html',
  standalone: false,
})
export class QuickViewModalComponent implements OnInit, OnDestroy {
  payload: QuickViewPayload | null = null;
  details: any = null;
  trailerUrl: SafeResourceUrl | null = null;
  hasTrailer = false;
  showTrailer = false;
  loadingTrailer = false;

  private sub?: Subscription;

  constructor(
    private quickViewService: QuickViewService,
    private moviesService: MoviesService,
    public watchlistService: WatchlistService,
    private sanitizer: DomSanitizer,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.sub = this.quickViewService.active$.subscribe((payload) => {
      this.payload = payload;
      this.details = payload?.item ?? null;
      this.trailerUrl = null;
      this.hasTrailer = false;
      this.showTrailer = false;

      if (payload?.item?.id) {
        this.loadExtras(payload.item.id, payload.mediaType, Boolean(payload.openTrailerImmediately));
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.payload) {
      this.close();
    }
  }

  private loadExtras(id: number, mediaType: 'movie' | 'tv', autoPlayTrailer: boolean): void {
    this.loadingTrailer = true;

    const details$ =
      mediaType === 'tv'
        ? this.moviesService.gewtTvFulldetails(id)
        : this.moviesService.getMovieDetails(id);

    details$.subscribe({
      next: (full) => {
        if (this.payload?.item?.id === id) {
          this.details = { ...this.payload.item, ...full };
        }
      },
      error: () => {
        // Keep base card data on fallback
      },
    });

    const videos$ =
      mediaType === 'tv'
        ? this.moviesService.getTvVideos(id)
        : this.moviesService.getMovieVideos(id);

    videos$.subscribe({
      next: (res) => {
        this.loadingTrailer = false;
        const list: any[] = Array.isArray(res?.results) ? res.results : [];
        const yt =
          list.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
          list.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
          list.find((v) => v.site === 'YouTube' && v.type === 'Teaser') ||
          list.find((v) => v.site === 'YouTube');

        if (yt?.key) {
          this.hasTrailer = true;
          this.trailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.youtube.com/embed/${yt.key}?autoplay=1&rel=0`
          );
          if (autoPlayTrailer) {
            this.showTrailer = true;
          }
        }
      },
      error: () => {
        this.loadingTrailer = false;
      },
    });
  }

  get title(): string {
    return this.details?.title || this.details?.name || 'Untitled';
  }

  get releaseYear(): string {
    const d = this.details?.release_date || this.details?.first_air_date;
    return d ? String(d).slice(0, 4) : '';
  }

  get runtimeLabel(): string {
    const mins = this.details?.runtime || this.details?.episode_run_time?.[0];
    if (!mins || typeof mins !== 'number') return '';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }

  get isSaved(): boolean {
    if (!this.payload?.item?.id) return false;
    return this.watchlistService.isInWatchlist(this.payload.item.id, this.payload.mediaType);
  }

  toggleWatchlist(): void {
    if (!this.payload) return;
    this.watchlistService.toggle(this.details || this.payload.item, this.payload.mediaType);
  }

  toggleTrailer(): void {
    if (!this.hasTrailer) return;
    this.showTrailer = !this.showTrailer;
  }

  openDetails(): void {
    if (!this.payload) return;
    const route = this.payload.mediaType === 'tv' ? ['/tvs', this.payload.item.id] : ['/movies', this.payload.item.id];
    this.close();
    this.router.navigate(route);
  }

  close(): void {
    this.showTrailer = false;
    this.trailerUrl = null;
    this.quickViewService.close();
  }
}
