import { Component, ElementRef, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, Subscription, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { MoviesService } from '../movies.service';
import { WatchlistService } from '../services/watchlist.service';

@Component({
  selector: 'app-nav',
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.css',
  standalone: false,
})
export class NavComponent implements OnInit, OnDestroy {
  isScrolled = false;
  isMobileMenuOpen = false;
  isSearchOpen = false;
  isProfileOpen = false;
  mobileSubmenu: 'movies' | 'tv' | 'genres' | null = null;

  searchQuery = '';
  suggestions: any[] = [];
  isSearching = false;
  watchlistCount = 0;
  selectedRegion = 'US';

  readonly regions = [
    { code: 'US', label: 'United States' },
    { code: 'IN', label: 'India' },
    { code: 'GB', label: 'United Kingdom' },
    { code: 'CA', label: 'Canada' },
    { code: 'AU', label: 'Australia' },
  ];

  readonly quickGenres = [
    { id: 28, name: 'Action' },
    { id: 35, name: 'Comedy' },
    { id: 18, name: 'Drama' },
    { id: 27, name: 'Horror' },
    { id: 10749, name: 'Romance' },
    { id: 878, name: 'Sci-Fi' },
    { id: 53, name: 'Thriller' },
    { id: 16, name: 'Animation' },
  ];

  @ViewChild('navSearchInput') navSearchInput?: ElementRef<HTMLInputElement>;

  private readonly isBrowser: boolean;
  private readonly searchTerms = new Subject<string>();
  private readonly subs = new Subscription();

  constructor(
    private moviesService: MoviesService,
    public watchlistService: WatchlistService,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      this.isScrolled = window.scrollY > 24;
    }

    this.subs.add(
      this.watchlistService.items$.subscribe((items) => {
        this.watchlistCount = items.length;
      })
    );

    this.subs.add(
      this.watchlistService.region$.subscribe((region) => {
        this.selectedRegion = region;
      })
    );

    this.subs.add(
      this.searchTerms
        .pipe(
          debounceTime(260),
          distinctUntilChanged(),
          switchMap((term) => {
            const clean = term.trim();
            if (clean.length < 2) {
              this.isSearching = false;
              return of({ results: [] });
            }
            this.isSearching = true;
            return this.moviesService.searchMulti(clean, 1).pipe(
              catchError(() => of({ results: [] }))
            );
          })
        )
        .subscribe((res) => {
          this.isSearching = false;
          const list: any[] = Array.isArray(res?.results) ? res.results : [];
          this.suggestions = list
            .filter((item) => item.media_type !== 'person' && (item.title || item.name))
            .slice(0, 6);
        })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (!this.isBrowser) return;
    this.isScrolled = window.scrollY > 24;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isSearchOpen = false;
    this.isProfileOpen = false;
    this.isMobileMenuOpen = false;
    this.suggestions = [];
  }

  toggleSearch(): void {
    this.isSearchOpen = !this.isSearchOpen;
    this.isProfileOpen = false;
    if (this.isSearchOpen && this.isBrowser) {
      setTimeout(() => this.navSearchInput?.nativeElement?.focus(), 60);
    } else {
      this.suggestions = [];
    }
  }

  onSearchInput(value: string): void {
    this.searchQuery = value;
    this.searchTerms.next(value);
  }

  submitSearch(): void {
    const q = this.searchQuery.trim();
    if (!q) {
      this.router.navigate(['/search']);
    } else {
      this.router.navigate(['/search'], { queryParams: { query: q } });
    }
    this.isSearchOpen = false;
    this.isMobileMenuOpen = false;
    this.suggestions = [];
  }

  openSuggestion(item: any): void {
    const isTv = item.media_type === 'tv' || (!item.title && item.name);
    this.isSearchOpen = false;
    this.isMobileMenuOpen = false;
    this.suggestions = [];
    this.router.navigate([isTv ? '/tvs' : '/movies', item.id]);
  }

  toggleProfileMenu(): void {
    this.isProfileOpen = !this.isProfileOpen;
    this.isSearchOpen = false;
  }

  setRegion(code: string): void {
    this.watchlistService.setRegion(code);
    this.isProfileOpen = false;
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    if (!this.isMobileMenuOpen) {
      this.mobileSubmenu = null;
    }
  }

  toggleMobileSubmenu(section: 'movies' | 'tv' | 'genres'): void {
    this.mobileSubmenu = this.mobileSubmenu === section ? null : section;
  }

  closeAllMenus(): void {
    this.isMobileMenuOpen = false;
    this.isProfileOpen = false;
    this.isSearchOpen = false;
    this.suggestions = [];
  }
}
