import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { WatchlistService } from '../../services/watchlist.service';
import { QuickViewService } from '../../services/quick-view.service';

@Component({
  selector: 'app-movie-card',
  templateUrl: './movie-card.component.html',
  standalone: false,
})
export class MovieCardComponent {
  @Input() item: any;
  @Input() mediaType: 'movie' | 'tv' | 'auto' = 'auto';
  @Input() genreMap: Record<number, string> = {};
  @Input() showRemoveButton: boolean = false;
  @Output() removed = new EventEmitter<any>();

  constructor(
    private router: Router,
    public watchlistService: WatchlistService,
    private quickViewService: QuickViewService
  ) {}

  get resolvedType(): 'movie' | 'tv' {
    if (this.mediaType === 'movie' || this.mediaType === 'tv') {
      return this.mediaType;
    }
    return this.watchlistService.resolveMediaType(this.item, 'movie');
  }

  get displayTitle(): string {
    return this.item?.title || this.item?.name || this.item?.original_title || this.item?.original_name || 'Untitled';
  }

  get releaseYear(): string {
    const date = this.item?.release_date || this.item?.first_air_date;
    return date ? String(date).slice(0, 4) : '';
  }

  get ratingFormatted(): string {
    const vote = Number(this.item?.vote_average || 0);
    return vote > 0 ? vote.toFixed(1) : 'NR';
  }

  get ratingColorClass(): string {
    const vote = Number(this.item?.vote_average || 0);
    if (vote >= 7.5) return 'text-emerald-400 border-emerald-400/30 bg-emerald-950/75';
    if (vote >= 6.0) return 'text-amber-300 border-amber-400/30 bg-amber-950/75';
    return 'text-gray-300 border-white/15 bg-black/75';
  }

  get genreLabels(): string[] {
    if (Array.isArray(this.item?.genres) && this.item.genres.length > 0) {
      return this.item.genres.slice(0, 2).map((g: any) => g.name);
    }
    if (Array.isArray(this.item?.genre_ids) && this.genreMap) {
      return this.item.genre_ids
        .map((id: number) => this.genreMap[id])
        .filter((name: string | undefined): name is string => Boolean(name))
        .slice(0, 2);
    }
    return [];
  }

  get detailsLink(): any[] {
    return this.resolvedType === 'tv' ? ['/tvs', this.item?.id] : ['/movies', this.item?.id];
  }

  get isSaved(): boolean {
    if (!this.item?.id) return false;
    return this.watchlistService.isInWatchlist(this.item.id, this.resolvedType);
  }

  navigateToDetails(): void {
    if (!this.item?.id) return;
    this.router.navigate(this.detailsLink);
  }

  onQuickView(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.quickViewService.open(this.item, this.resolvedType);
  }

  onToggleWatchlist(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.showRemoveButton) {
      this.watchlistService.remove(this.item.id, this.resolvedType);
      this.removed.emit(this.item);
      return;
    }
    this.watchlistService.toggle(this.item, this.resolvedType);
  }
}
