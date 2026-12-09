import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MoviesService } from '../movies.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  standalone: false,
})
export class HomeComponent implements OnInit {
  genreMap: Record<number, string> = {};

  latestReleases: any[] = [];
  topRatedMovies: any[] = [];
  upcomingMovies: any[] = [];
  popularSeries: any[] = [];
  actionMovies: any[] = [];
  sciFiMovies: any[] = [];
  horrorThrillerMovies: any[] = [];
  recommendedMovies: any[] = [];
  connectionError = false;

  loadingStates = {
    latest: true,
    topRated: true,
    upcoming: true,
    series: true,
    action: true,
    sciFi: true,
    horror: true,
    recommended: true,
  };

  private readonly isBrowser: boolean;

  constructor(
    private moviesService: MoviesService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.genreMap = this.moviesService.getDefaultGenreMap();
    if (!this.isBrowser) return;
    this.loadGenres();
    this.loadCollections();
  }

  retryLoad(): void {
    this.connectionError = false;
    this.loadingStates = {
      latest: true,
      topRated: true,
      upcoming: true,
      series: true,
      action: true,
      sciFi: true,
      horror: true,
      recommended: true,
    };
    this.loadGenres();
    this.loadCollections();
  }

  private loadGenres(): void {
    this.moviesService.getMovieGenres().subscribe({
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
    this.moviesService.getTvGenres().subscribe({
      next: (res) => {
        const list: any[] = Array.isArray(res?.genres) ? res.genres : [];
        const map: Record<number, string> = { ...this.genreMap };
        for (const g of list) {
          if (!map[g.id]) map[g.id] = g.name;
        }
        this.genreMap = map;
      },
      error: () => {
        // Ignore TV genre fallback failure
      },
    });
  }

  private loadCollections(): void {
    // 3. Latest Releases
    this.moviesService.getMovies('now_playing', 1).subscribe({
      next: (res) => {
        this.latestReleases = Array.isArray(res?.results) ? res.results : [];
        this.loadingStates.latest = false;
      },
      error: () => {
        this.loadingStates.latest = false;
        this.connectionError = true;
      },
    });

    // 4. Top Rated Movies
    this.moviesService.getMovies('top_rated', 1).subscribe({
      next: (res) => {
        this.topRatedMovies = Array.isArray(res?.results) ? res.results : [];
        this.loadingStates.topRated = false;
      },
      error: () => {
        this.loadingStates.topRated = false;
      },
    });

    // 5. Upcoming Movies
    this.moviesService.getMovies('upcoming', 1).subscribe({
      next: (res) => {
        this.upcomingMovies = Array.isArray(res?.results) ? res.results : [];
        this.loadingStates.upcoming = false;
      },
      error: () => {
        this.loadingStates.upcoming = false;
      },
    });

    // 6. Popular Web Series
    this.moviesService.getTV('popular', 1).subscribe({
      next: (res) => {
        this.popularSeries = Array.isArray(res?.results) ? res.results : [];
        this.loadingStates.series = false;
      },
      error: () => {
        this.loadingStates.series = false;
      },
    });

    // 7. Action & Adventure
    this.moviesService
      .discoverMovies({ with_genres: '28,12', sort_by: 'popularity.desc', page: 1 })
      .subscribe({
        next: (res) => {
          this.actionMovies = Array.isArray(res?.results) ? res.results : [];
          this.loadingStates.action = false;
        },
        error: () => {
          this.loadingStates.action = false;
        },
      });

    // 8. Science Fiction
    this.moviesService
      .discoverMovies({ with_genres: '878', sort_by: 'popularity.desc', page: 1 })
      .subscribe({
        next: (res) => {
          this.sciFiMovies = Array.isArray(res?.results) ? res.results : [];
          this.loadingStates.sciFi = false;
        },
        error: () => {
          this.loadingStates.sciFi = false;
        },
      });

    // 9. Horror & Thriller
    this.moviesService
      .discoverMovies({ with_genres: '27,53', sort_by: 'popularity.desc', page: 1 })
      .subscribe({
        next: (res) => {
          this.horrorThrillerMovies = Array.isArray(res?.results) ? res.results : [];
          this.loadingStates.horror = false;
        },
        error: () => {
          this.loadingStates.horror = false;
        },
      });

    // 10. Recommended Movies (seeded dynamically from current top popular movie)
    this.moviesService.getPopularMovieDetails(1).subscribe({
      next: (popRes) => {
        const seedId = popRes?.results?.[0]?.id;
        if (!seedId) {
          this.loadFallbackRecommendations();
          return;
        }
        this.moviesService.getRecommendedMovies(seedId, 1).subscribe({
          next: (recRes) => {
            const list: any[] = Array.isArray(recRes?.results) ? recRes.results : [];
            if (list.length > 0) {
              this.recommendedMovies = list;
              this.loadingStates.recommended = false;
            } else {
              this.loadFallbackRecommendations();
            }
          },
          error: () => this.loadFallbackRecommendations(),
        });
      },
      error: () => this.loadFallbackRecommendations(),
    });
  }

  private loadFallbackRecommendations(): void {
    this.moviesService
      .discoverMovies({ sort_by: 'vote_average.desc', 'vote_average.gte': 7.5, page: 1 })
      .subscribe({
        next: (res) => {
          this.recommendedMovies = Array.isArray(res?.results) ? res.results : [];
          this.loadingStates.recommended = false;
        },
        error: () => {
          this.loadingStates.recommended = false;
        },
      });
  }
}
