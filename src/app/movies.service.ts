import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface DiscoverParams {
  page?: number;
  with_genres?: string;
  sort_by?: string;
  primary_release_year?: string;
  'vote_average.gte'?: number;
  with_original_language?: string;
}

export const DEFAULT_MOVIE_GENRES: { id: number; name: string }[] = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Science Fiction' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' },
];

@Injectable({
  providedIn: 'root'
})
export class MoviesService {

  private API_KEY = '493132bae2a8018dd00443aec8aadfda';
  private ACCESS_TOKEN =
    'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0OTMxMzJiYWUyYTgwMThkZDAwNDQzYWVjOGFhZGZkYSIsIm5iZiI6MTczMTc1NjE2OS43NDg5OTYsInN1YiI6IjY3MzVmYzViNmJkNDg4OWJmYmM3NzlmZSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.c6AvNO8E22pjK3xEZhrmFkFJ-VSvgn5m02Uza7b1_7I';
  private TMDB_BASE = 'https://api.themoviedb.org/3';
  private MOVIE_BASE = 'https://api.themoviedb.org/3/movie';
  private SEARCH_BASE = 'https://api.themoviedb.org/3/search/movie';
  private trending_url = 'https://api.themoviedb.org/3/trending/all/day';
  private trending_url_week = 'https://api.themoviedb.org/3/trending/all/week';
  private values = 'day';
  private url = this.trending_url;
  private TV_URL = 'https://api.themoviedb.org/3/trending/tv/week';
  private TV_List_URL = 'https://api.themoviedb.org/3/tv';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.ACCESS_TOKEN}`,
    });
  }

  sendValue(value: string): void {
    this.values = value;
    this.url = this.values === 'day' ? this.trending_url : this.trending_url_week;
  }

  // Fetch movie details by ID
  getPopularMovieDetails(page: number = 1): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/popular`, {
      params: {
        api_key: this.API_KEY,
        page: page.toString(),
      },
    });
  }

  getTopRatedMovieDetails(page: number = 1): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/top_rated`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
        page: page.toString(),
      },
    });
  }

  getTrendingMovieDetails(page: number = 1): Observable<any> {
    return this.http.get(this.url, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
        page: page.toString(),
      },
    });
  }

  getTVDetails(page: number = 1): Observable<any> {
    return this.http.get(this.TV_URL, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
        page: page.toString(),
      },
    });
  }

  gewtTvFulldetails(movieId: number): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${movieId}`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  // Search for movies
  searchMovies(query: string): Observable<any> {
    return this.http.get(this.SEARCH_BASE, {
      headers: this.getAuthHeaders(),
      params: {
        query,
        api_key: this.API_KEY,
      },
    });
  }

  searchMoviesPaged(query: string, page: number = 1): Observable<any> {
    return this.http.get(this.SEARCH_BASE, {
      headers: this.getAuthHeaders(),
      params: {
        query,
        page: page.toString(),
        api_key: this.API_KEY,
      },
    });
  }

  searchMulti(query: string, page: number = 1): Observable<any> {
    return this.http.get(`${this.TMDB_BASE}/search/multi`, {
      headers: this.getAuthHeaders(),
      params: {
        query,
        page: page.toString(),
        api_key: this.API_KEY,
      },
    });
  }

  getMovieDetails(movieId: number): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getSimilarMovies(movieId: number): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}/similar`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getRecommendedMovies(movieId: number, page: number = 1): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}/recommendations`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
        page: page.toString(),
      },
    });
  }

  getMovieDetailsCredits(movieId: number): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}/credits`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getMovieReviews(movieId: number): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}/reviews`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getMovieVideos(movieId: number): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}/videos`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getTvVideos(movieId: number): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${movieId}/videos`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getSimilarTV(movieId: number): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${movieId}/similar`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getTVCast(movieId: number): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${movieId}/credits`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getTvReviews(tvId: number): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${tvId}/reviews`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getMovies(category: string, page: number = 1): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${category}`, {
      params: {
        api_key: this.API_KEY,
        page: page.toString(),
      },
    });
  }

  getTV(category: string, page: number = 1): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${category}`, {
      params: {
        api_key: this.API_KEY,
        page: page.toString(),
      },
    });
  }

  getDefaultGenreMap(): Record<number, string> {
    const map: Record<number, string> = {};
    for (const g of DEFAULT_MOVIE_GENRES) {
      map[g.id] = g.name;
    }
    return map;
  }

  getMovieGenres(): Observable<any> {
    return this.http.get(`${this.TMDB_BASE}/genre/movie/list`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getTvGenres(): Observable<any> {
    return this.http.get(`${this.TMDB_BASE}/genre/tv/list`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  discoverMovies(options: DiscoverParams = {}): Observable<any> {
    let params = new HttpParams().set('api_key', this.API_KEY);
    if (options.page) params = params.set('page', options.page.toString());
    if (options.with_genres) params = params.set('with_genres', options.with_genres);
    if (options.sort_by) params = params.set('sort_by', options.sort_by);
    if (options.primary_release_year) params = params.set('primary_release_year', options.primary_release_year);
    if (options['vote_average.gte'] !== undefined && options['vote_average.gte'] > 0) {
      params = params.set('vote_average.gte', options['vote_average.gte'].toString());
      params = params.set('vote_count.gte', '50');
    }
    if (options.with_original_language) {
      params = params.set('with_original_language', options.with_original_language);
    }

    return this.http.get(`${this.TMDB_BASE}/discover/movie`, {
      headers: this.getAuthHeaders(),
      params,
    });
  }

  getMovieWatchProviders(movieId: number): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}/watch/providers`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getTvWatchProviders(tvId: number): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${tvId}/watch/providers`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getMovieImages(movieId: number): Observable<any> {
    return this.http.get(`${this.MOVIE_BASE}/${movieId}/images`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }

  getTvImages(tvId: number): Observable<any> {
    return this.http.get(`${this.TV_List_URL}/${tvId}/images`, {
      headers: this.getAuthHeaders(),
      params: {
        api_key: this.API_KEY,
      },
    });
  }
}
