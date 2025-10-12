// TMDB API service for fetching movie and TV show data

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  original_title: string;
  popularity: number;
  video: boolean;
}

export interface TVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  last_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  origin_country: string[];
  original_language: string;
  original_name: string;
  popularity: number;
  number_of_episodes: number;
  number_of_seasons: number;
}

export interface MovieDetails extends Movie {
  genres: Genre[];
  runtime: number;
  production_companies: ProductionCompany[];
  production_countries: ProductionCountry[];
  spoken_languages: SpokenLanguage[];
  status: string;
  tagline: string;
  budget: number;
  revenue: number;
  imdb_id: string;
  homepage: string;
}

export interface TVShowDetails extends TVShow {
  created_by: Creator[];
  genres: Genre[];
  in_production: boolean;
  languages: string[];
  networks: Network[];
  production_companies: ProductionCompany[];
  seasons: Season[];
  status: string;
  tagline: string;
  type: string;
}

export interface Season {
  air_date: string;
  episode_count: number;
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
}

export interface Episode {
  air_date: string;
  episode_number: number;
  id: number;
  name: string;
  overview: string;
  production_code: string;
  season_number: number;
  still_path: string | null;
  vote_average: number;
  vote_count: number;
  runtime: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface SpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface Creator {
  id: number;
  credit_id: string;
  name: string;
  gender: number;
  profile_path: string | null;
}

export interface Network {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface Cast {
  adult: boolean;
  gender: number;
  id: number;
  known_for_department: string;
  name: string;
  original_name: string;
  popularity: number;
  profile_path: string | null;
  cast_id: number;
  character: string;
  credit_id: string;
  order: number;
}

export interface Crew {
  adult: boolean;
  gender: number;
  id: number;
  known_for_department: string;
  name: string;
  original_name: string;
  popularity: number;
  profile_path: string | null;
  credit_id: string;
  department: string;
  job: string;
}

export interface Credits {
  id: number;
  cast: Cast[];
  crew: Crew[];
}

export interface Video {
  iso_639_1: string;
  iso_3166_1: string;
  name: string;
  key: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
  id: string;
}

export interface Videos {
  id: number;
  results: Video[];
}

class TMDBService {
  private apiKey: string;

  constructor() {
    this.apiKey = API_KEY || '';
    if (!this.apiKey) {
      console.warn('TMDB API key not found. Please add VITE_TMDB_API_KEY to your environment variables.');
    }
  }

  private async makeRequest<T>(endpoint: string): Promise<T> {
    if (!this.apiKey) {
      throw new Error('TMDB API key is required');
    }

    const url = `${TMDB_BASE_URL}${endpoint}`;
    
    try {
      // Check if the API key is a JWT token (starts with ey) or a regular API key
      const isJWT = this.apiKey.startsWith('ey');
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (isJWT) {
        // Use Bearer token authentication
        headers['Authorization'] = `Bearer ${this.apiKey}`;
      } else {
        // Use API key parameter
        const separator = endpoint.includes('?') ? '&' : '?';
        const finalUrl = `${url}${separator}api_key=${this.apiKey}`;
        
        const response = await fetch(finalUrl, { headers });
        if (!response.ok) {
          throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
        }
        return await response.json();
      }

      const response = await fetch(url, { headers });
      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('TMDB API request failed:', error);
      throw error;
    }
  }

  // Image URL helpers
  getImageUrl(path: string | null, size: string = 'w500'): string {
    if (!path) return '/placeholder.svg';
    return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
  }

  getPosterUrl(path: string | null, size: 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w500'): string {
    return this.getImageUrl(path, size);
  }

  getBackdropUrl(path: string | null, size: 'w300' | 'w780' | 'w1280' | 'original' = 'w1280'): string {
    return this.getImageUrl(path, size);
  }

  getProfileUrl(path: string | null, size: 'w45' | 'w185' | 'h632' | 'original' = 'w185'): string {
    return this.getImageUrl(path, size);
  }

  // Movies
  async getPopularMovies(page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/movie/popular?page=${page}`);
  }

  async getTopRatedMovies(page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/movie/top_rated?page=${page}`);
  }

  async getNowPlayingMovies(page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/movie/now_playing?page=${page}`);
  }

  async getUpcomingMovies(page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/movie/upcoming?page=${page}`);
  }

  async getMovieDetails(movieId: number): Promise<MovieDetails> {
    return this.makeRequest(`/movie/${movieId}`);
  }

  async getMovieCredits(movieId: number): Promise<Credits> {
    return this.makeRequest(`/movie/${movieId}/credits`);
  }

  async getMovieVideos(movieId: number): Promise<Videos> {
    return this.makeRequest(`/movie/${movieId}/videos`);
  }

  // TV Shows
  async getPopularTVShows(page: number = 1): Promise<{ results: TVShow[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/tv/popular?page=${page}`);
  }

  async getTopRatedTVShows(page: number = 1): Promise<{ results: TVShow[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/tv/top_rated?page=${page}`);
  }

  async getOnTheAirTVShows(page: number = 1): Promise<{ results: TVShow[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/tv/on_the_air?page=${page}`);
  }

  async getAiringTodayTVShows(page: number = 1): Promise<{ results: TVShow[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/tv/airing_today?page=${page}`);
  }

  async getTVShowDetails(tvId: number): Promise<TVShowDetails> {
    return this.makeRequest(`/tv/${tvId}`);
  }

  // Alias for TVDetail.tsx compatibility
  async getTVDetails(tvId: number): Promise<TVShowDetails> {
    return this.getTVShowDetails(tvId);
  }

  async getTVShowCredits(tvId: number): Promise<Credits> {
    return this.makeRequest(`/tv/${tvId}/credits`);
  }

  // Alias for TVDetail.tsx compatibility
  async getTVCredits(tvId: number): Promise<Credits> {
    return this.getTVShowCredits(tvId);
  }

  async getTVShowVideos(tvId: number): Promise<Videos> {
    return this.makeRequest(`/tv/${tvId}/videos`);
  }

  async getSeasonDetails(tvId: number, seasonNumber: number): Promise<Season & { episodes: Episode[] }> {
    return this.makeRequest(`/tv/${tvId}/season/${seasonNumber}`);
  }

  // Alias for TVDetail.tsx compatibility
  async getTVSeasons(tvId: number): Promise<{ seasons: Season[] }> {
    const tvDetails = await this.getTVDetails(tvId);
    return { seasons: tvDetails.seasons };
  }

  // Alias for TVDetail.tsx compatibility
  async getTVSeasonDetails(tvId: number, seasonNumber: number): Promise<Season & { episodes: Episode[] }> {
    return this.getSeasonDetails(tvId, seasonNumber);
  }

  async getEpisodeDetails(tvId: number, seasonNumber: number, episodeNumber: number): Promise<Episode> {
    return this.makeRequest(`/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}`);
  }

  // Search
  async searchMovies(query: string, page: number = 1): Promise<{ results: Movie[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/search/movie?query=${encodeURIComponent(query)}&page=${page}`);
  }

  async searchTVShows(query: string, page: number = 1): Promise<{ results: TVShow[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/search/tv?query=${encodeURIComponent(query)}&page=${page}`);
  }

  async searchMulti(query: string, page: number = 1): Promise<{ results: (Movie | TVShow)[]; page: number; total_pages: number; total_results: number }> {
    return this.makeRequest(`/search/multi?query=${encodeURIComponent(query)}&page=${page}`);
  }

  // Genres
  async getMovieGenres(): Promise<{ genres: Genre[] }> {
    return this.makeRequest('/genre/movie/list');
  }

  async getTVGenres(): Promise<{ genres: Genre[] }> {
    return this.makeRequest('/genre/tv/list');
  }

  // Discover
  async discoverMovies(params: {
    page?: number;
    genre?: number;
    year?: number;
    sort_by?: string;
    vote_average_gte?: number;
    vote_average_lte?: number;
    with_runtime_gte?: number;
    with_runtime_lte?: number;
  } = {}): Promise<{ results: Movie[]; page: number; total_pages: number; total_results: number }> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });
    return this.makeRequest(`/discover/movie?${queryParams.toString()}`);
  }

  async discoverTVShows(params: {
    page?: number;
    genre?: number;
    year?: number;
    sort_by?: string;
    vote_average_gte?: number;
    vote_average_lte?: number;
  } = {}): Promise<{ results: TVShow[]; page: number; total_pages: number; total_results: number }> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });
    return this.makeRequest(`/discover/tv?${queryParams.toString()}`);
  }
}

export const tmdbService = new TMDBService();
export default tmdbService;