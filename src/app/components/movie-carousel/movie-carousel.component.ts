import { Component, ElementRef, Input, ViewChild } from '@angular/core';

@Component({
  selector: 'app-movie-carousel',
  templateUrl: './movie-carousel.component.html',
  standalone: false,
})
export class MovieCarouselComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() movies: any[] = [];
  @Input() viewAllLink: string | any[] | null = null;
  @Input() viewAllQueryParams: Record<string, any> | null = null;
  @Input() loading: boolean = false;
  @Input() mediaType: 'movie' | 'tv' | 'auto' = 'auto';
  @Input() genreMap: Record<number, string> = {};

  @ViewChild('scrollTrack') scrollTrack?: ElementRef<HTMLDivElement>;

  readonly skeletonPlaceholders = Array.from({ length: 8 });

  scroll(direction: 'left' | 'right'): void {
    const track = this.scrollTrack?.nativeElement;
    if (!track) return;
    const distance = Math.max(track.clientWidth * 0.78, 320);
    track.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  }
}
