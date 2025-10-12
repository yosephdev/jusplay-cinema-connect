import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Search as SearchIcon, 
  Filter, 
  X, 
  Star, 
  Calendar, 
  Clock,
  Play,
  Heart,
  ArrowLeft
} from 'lucide-react';
import { tmdbService, type Movie, type TVShow, type Genre } from '@/services/tmdb';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface Favorite {
  media_type: string;
  tmdb_id: number;
}

interface SearchResult {
  results: Movie[] | TVShow[];
  total_results: number;
  page: number;
  total_pages: number;
}

interface SearchFilters {
  query: string;
  mediaType: 'all' | 'movie' | 'tv';
  genres: number[];
  yearMin: number;
  yearMax: number;
  ratingMin: number;
  ratingMax: number;
  sortBy: string;
}

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Popularity (High to Low)' },
  { value: 'popularity.asc', label: 'Popularity (Low to High)' },
  { value: 'vote_average.desc', label: 'Rating (High to Low)' },
  { value: 'vote_average.asc', label: 'Rating (Low to High)' },
  { value: 'release_date.desc', label: 'Release Date (Newest)' },
  { value: 'release_date.asc', label: 'Release Date (Oldest)' },
  { value: 'title.asc', label: 'Title (A-Z)' },
  { value: 'title.desc', label: 'Title (Z-A)' }
];

const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get('q') || '',
    mediaType: (searchParams.get('type') as 'all' | 'movie' | 'tv') || 'all',
    genres: [],
    yearMin: 1900,
    yearMax: new Date().getFullYear(),
    ratingMin: 0,
    ratingMax: 10,
    sortBy: 'popularity.desc'
  });

  const [results, setResults] = useState<{
    movies: Movie[];
    tvShows: TVShow[];
    totalMovies: number;
    totalTVShows: number;
  }>({
    movies: [],
    tvShows: [],
    totalMovies: 0,
    totalTVShows: 0
  });

  const [movieGenres, setMovieGenres] = useState<Genre[]>([]);
  const [tvGenres, setTVGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Load genres on component mount
  useEffect(() => {
    const loadGenres = async () => {
      try {
        const [movieGenresData, tvGenresData] = await Promise.all([
          tmdbService.getMovieGenres(),
          tmdbService.getTVGenres()
        ]);
        setMovieGenres(movieGenresData.genres);
        setTVGenres(tvGenresData.genres);
      } catch (error) {
        console.error('Error loading genres:', error);
      }
    };
    loadGenres();
  }, []);

  // Load user favorites
  useEffect(() => {
    const loadFavorites = async () => {
      if (!user) return;
      
      try {
        const response = await fetch('http://localhost:4000/api/favorites', {
          headers: {
            'Authorization': `Bearer ${user.access_token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          const favoriteIds = new Set<string>(
            data.favorites.map((fav: Favorite) => `${fav.media_type}-${fav.tmdb_id}`)
          );
          setFavorites(favoriteIds);
        }
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    };
    
    loadFavorites();
  }, [user]);

  // Perform search with debouncing
  const performSearch = React.useCallback(async () => {
    setLoading(true);
    
    try {
      let movieResults = { results: [] as Movie[], total_results: 0 };
      let tvResults = { results: [] as TVShow[], total_results: 0 };

      if (filters.query.trim()) {
        // Text search
        if (filters.mediaType === 'all' || filters.mediaType === 'movie') {
          movieResults = await tmdbService.searchMovies(filters.query, page);
        }
        if (filters.mediaType === 'all' || filters.mediaType === 'tv') {
          tvResults = await tmdbService.searchTVShows(filters.query, page);
        }
      } else {
        // Discovery with filters
        const discoverParams = {
          page,
          sort_by: filters.sortBy,
          vote_average_gte: filters.ratingMin,
          vote_average_lte: filters.ratingMax,
          with_genres: filters.genres.length > 0 ? filters.genres.join(',') : undefined
        };

        if (filters.mediaType === 'all' || filters.mediaType === 'movie') {
          movieResults = await tmdbService.discoverMovies({
            ...discoverParams,
            year: filters.yearMin !== 1900 || filters.yearMax !== new Date().getFullYear() 
              ? undefined 
              : undefined
          });
        }
        
        if (filters.mediaType === 'all' || filters.mediaType === 'tv') {
          tvResults = await tmdbService.discoverTVShows({
            ...discoverParams
          });
        }
      }

      // Apply additional filters
      const filteredMovies = movieResults.results.filter((movie: Movie) => {
        if (filters.genres.length > 0 && !filters.genres.some(g => movie.genre_ids.includes(g))) {
          return false;
        }
        const year = new Date(movie.release_date).getFullYear();
        if (year < filters.yearMin || year > filters.yearMax) return false;
        if (movie.vote_average < filters.ratingMin || movie.vote_average > filters.ratingMax) return false;
        return true;
      });

      const filteredTVShows = tvResults.results.filter((show: TVShow) => {
        if (filters.genres.length > 0 && !filters.genres.some(g => show.genre_ids.includes(g))) {
          return false;
        }
        const year = new Date(show.first_air_date).getFullYear();
        if (year < filters.yearMin || year > filters.yearMax) return false;
        if (show.vote_average < filters.ratingMin || show.vote_average > filters.ratingMax) return false;
        return true;
      });

      setResults(prevResults => ({
        movies: page === 1 ? filteredMovies : [...prevResults.movies, ...filteredMovies],
        tvShows: page === 1 ? filteredTVShows : [...prevResults.tvShows, ...filteredTVShows],
        totalMovies: movieResults.total_results,
        totalTVShows: tvResults.total_results
      }));

    } catch (error) {
      console.error('Search error:', error);
      toast({
        variant: "destructive",
        title: "Search Error",
        description: "Failed to search for content"
      });
    } finally {
      setLoading(false);
    }
  }, [filters, page, toast]);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      performSearch();
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [performSearch]);  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPage(1);
    // Reset results when filters change
    setResults({
      movies: [],
      tvShows: [],
      totalMovies: 0,
      totalTVShows: 0
    });
    
    // Update URL params
    const params = new URLSearchParams();
    if (newFilters.query !== undefined ? newFilters.query : filters.query) {
      params.set('q', newFilters.query !== undefined ? newFilters.query : filters.query);
    }
    if (newFilters.mediaType !== undefined ? newFilters.mediaType : filters.mediaType) {
      params.set('type', newFilters.mediaType !== undefined ? newFilters.mediaType : filters.mediaType);
    }
    setSearchParams(params);
  };

  const handleGenreToggle = (genreId: number) => {
    const newGenres = filters.genres.includes(genreId)
      ? filters.genres.filter(g => g !== genreId)
      : [...filters.genres, genreId];
    
    handleFilterChange({ genres: newGenres });
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      mediaType: 'all',
      genres: [],
      yearMin: 1900,
      yearMax: new Date().getFullYear(),
      ratingMin: 0,
      ratingMax: 10,
      sortBy: 'popularity.desc'
    });
    setPage(1);
    setResults({
      movies: [],
      tvShows: [],
      totalMovies: 0,
      totalTVShows: 0
    });
    setSearchParams(new URLSearchParams());
  };

  const toggleFavorite = async (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Required",
        description: "Please log in to add favorites"
      });
      return;
    }

    try {
      const response = await fetch('http://localhost:4000/api/favorites/toggle', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tmdb_id: item.id,
          media_type: mediaType,
          title: 'title' in item ? item.title : item.name,
          poster_path: item.poster_path,
          overview: item.overview,
          vote_average: item.vote_average,
          release_date: 'release_date' in item ? item.release_date : item.first_air_date
        })
      });

      if (response.ok) {
        const data = await response.json();
        const favoriteKey = `${mediaType}-${item.id}`;
        
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          if (data.added) {
            newFavorites.add(favoriteKey);
          } else {
            newFavorites.delete(favoriteKey);
          }
          return newFavorites;
        });

        toast({
          title: data.added ? "Added to Favorites" : "Removed from Favorites",
          description: data.added 
            ? `${'title' in item ? item.title : item.name} has been added to your favorites`
            : `${'title' in item ? item.title : item.name} has been removed from your favorites`
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update favorites"
      });
    }
  };

  const allGenres = [...movieGenres, ...tvGenres].reduce((acc, genre) => {
    if (!acc.some(g => g.id === genre.id)) {
      acc.push(genre);
    }
    return acc;
  }, [] as Genre[]);

  const totalResults = results.totalMovies + results.totalTVShows;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button 
            onClick={() => navigate('/')} 
            variant="ghost" 
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
          
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder="Search for movies and TV shows..."
            value={filters.query}
            onChange={(e) => handleFilterChange({ query: e.target.value })}
            className="pl-10 pr-4 py-3 text-lg bg-gray-800 border-gray-700 text-white placeholder-gray-400"
          />
        </div>

        {/* Media Type Tabs */}
        <Tabs
          value={filters.mediaType}
          onValueChange={(value) => handleFilterChange({ mediaType: value as 'all' | 'movie' | 'tv' })}
          className="mb-6"
        >
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="movie">Movies</TabsTrigger>
            <TabsTrigger value="tv">TV Shows</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Advanced Filters */}
        {showFilters && (
          <Card className="bg-gray-800 border-gray-700 mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Advanced Filters</CardTitle>
                <Button onClick={clearFilters} variant="ghost" size="sm">
                  <X className="h-4 w-4 mr-2" />
                  Clear All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Genres */}
              <div>
                <h3 className="text-white font-medium mb-3">Genres</h3>
                <div className="flex flex-wrap gap-2">
                  {allGenres.map((genre) => (
                    <div key={genre.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`genre-${genre.id}`}
                        checked={filters.genres.includes(genre.id)}
                        onCheckedChange={() => handleGenreToggle(genre.id)}
                      />
                      <label
                        htmlFor={`genre-${genre.id}`}
                        className="text-sm text-gray-300 cursor-pointer"
                      >
                        {genre.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="bg-gray-600" />

              {/* Year Range */}
              <div>
                <h3 className="text-white font-medium mb-3">Release Year</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">From</label>
                    <Select
                      value={filters.yearMin.toString()}
                      onValueChange={(value) => handleFilterChange({ yearMin: parseInt(value) })}
                    >
                      <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 border-gray-600">
                        {Array.from({ length: 25 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return (
                            <SelectItem key={year} value={year.toString()}>
                              {year}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">To</label>
                    <Select
                      value={filters.yearMax.toString()}
                      onValueChange={(value) => handleFilterChange({ yearMax: parseInt(value) })}
                    >
                      <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 border-gray-600">
                        {Array.from({ length: 25 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return (
                            <SelectItem key={year} value={year.toString()}>
                              {year}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator className="bg-gray-600" />

              {/* Rating Range */}
              <div>
                <h3 className="text-white font-medium mb-3">
                  Rating: {filters.ratingMin} - {filters.ratingMax}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Minimum Rating</label>
                    <Slider
                      value={[filters.ratingMin]}
                      onValueChange={([value]) => handleFilterChange({ ratingMin: value })}
                      max={10}
                      min={0}
                      step={0.5}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Maximum Rating</label>
                    <Slider
                      value={[filters.ratingMax]}
                      onValueChange={([value]) => handleFilterChange({ ratingMax: value })}
                      max={10}
                      min={0}
                      step={0.5}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <Separator className="bg-gray-600" />

              {/* Sort By */}
              <div>
                <h3 className="text-white font-medium mb-3">Sort By</h3>
                <Select
                  value={filters.sortBy}
                  onValueChange={(value) => handleFilterChange({ sortBy: value })}
                >
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Summary */}
        {!loading && totalResults > 0 && (
          <div className="mb-6">
            <p className="text-gray-300">
              Found {totalResults} results
              {filters.query && ` for "${filters.query}"`}
            </p>
          </div>
        )}

        {/* Results */}
        <Tabs value={filters.mediaType === 'all' ? 'movies' : filters.mediaType} className="space-y-6">
          {filters.mediaType === 'all' && (
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              <TabsTrigger value="movies">Movies ({results.totalMovies})</TabsTrigger>
              <TabsTrigger value="tv">TV Shows ({results.totalTVShows})</TabsTrigger>
            </TabsList>
          )}

          {(filters.mediaType === 'all' || filters.mediaType === 'movie') && (
            <TabsContent value="movies">
              {loading && page === 1 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {[...Array(10)].map((_, i) => (
                    <Skeleton key={i} className="h-96 w-full" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {results.movies.map((movie) => (
                      <Card
                        key={movie.id}
                        className="bg-gray-800 border-gray-700 hover:bg-gray-750 transition-colors cursor-pointer group"
                        onClick={() => navigate(`/movie/${movie.id}`)}
                      >
                        <CardContent className="p-0">
                          <div className="relative">
                            {movie.poster_path ? (
                              <img
                                src={tmdbService.getImageUrl(movie.poster_path)}
                                alt={movie.title}
                                className="w-full h-64 object-cover rounded-t-lg"
                              />
                            ) : (
                              <div className="w-full h-64 bg-gray-700 rounded-t-lg flex items-center justify-center">
                                <Play className="h-12 w-12 text-gray-500" />
                              </div>
                            )}
                            
                            {/* Overlay buttons */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!user) { navigate('/auth'); return; }
                                  navigate(`/movie/${movie.id}`);
                                }}
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Watch
                              </Button>
                            </div>

                            {/* Favorite button */}
                            {user && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(movie, 'movie');
                                }}
                              >
                                <Heart
                                  className={`h-4 w-4 ${
                                    favorites.has(`movie-${movie.id}`)
                                      ? 'fill-red-500 text-red-500'
                                      : 'text-white'
                                  }`}
                                />
                              </Button>
                            )}
                          </div>

                          <div className="p-3">
                            <h3 className="text-white font-medium text-sm line-clamp-1 mb-1">
                              {movie.title}
                            </h3>
                            <div className="flex items-center justify-between text-xs text-gray-400">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{new Date(movie.release_date).getFullYear()}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                <span>{movie.vote_average.toFixed(1)}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Load More Button */}
                  {results.movies.length < results.totalMovies && !loading && (
                    <div className="text-center mt-8">
                      <Button
                        onClick={() => setPage(prev => prev + 1)}
                        variant="outline"
                        disabled={loading}
                      >
                        {loading ? 'Loading...' : 'Load More Movies'}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          )}

          {(filters.mediaType === 'all' || filters.mediaType === 'tv') && (
            <TabsContent value="tv">
              {loading && page === 1 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {[...Array(10)].map((_, i) => (
                    <Skeleton key={i} className="h-96 w-full" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {results.tvShows.map((show) => (
                      <Card
                        key={show.id}
                        className="bg-gray-800 border-gray-700 hover:bg-gray-750 transition-colors cursor-pointer group"
                        onClick={() => navigate(`/tv/${show.id}`)}
                      >
                        <CardContent className="p-0">
                          <div className="relative">
                            {show.poster_path ? (
                              <img
                                src={tmdbService.getImageUrl(show.poster_path)}
                                alt={show.name}
                                className="w-full h-64 object-cover rounded-t-lg"
                              />
                            ) : (
                              <div className="w-full h-64 bg-gray-700 rounded-t-lg flex items-center justify-center">
                                <Play className="h-12 w-12 text-gray-500" />
                              </div>
                            )}
                            
                            {/* Overlay buttons */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Button
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!user) { navigate('/auth'); return; }
                                  navigate(`/tv/${show.id}`);
                                }}
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Watch
                              </Button>
                            </div>

                            {/* Favorite button */}
                            {user && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleFavorite(show, 'tv');
                                }}
                              >
                                <Heart
                                  className={`h-4 w-4 ${
                                    favorites.has(`tv-${show.id}`)
                                      ? 'fill-red-500 text-red-500'
                                      : 'text-white'
                                  }`}
                                />
                              </Button>
                            )}
                          </div>

                          <div className="p-3">
                            <h3 className="text-white font-medium text-sm line-clamp-1 mb-1">
                              {show.name}
                            </h3>
                            <div className="flex items-center justify-between text-xs text-gray-400">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{new Date(show.first_air_date).getFullYear()}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                <span>{show.vote_average.toFixed(1)}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Load More Button */}
                  {results.tvShows.length < results.totalTVShows && !loading && (
                    <div className="text-center mt-8">
                      <Button
                        onClick={() => setPage(prev => prev + 1)}
                        variant="outline"
                        disabled={loading}
                      >
                        {loading ? 'Loading...' : 'Load More TV Shows'}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          )}
        </Tabs>

        {/* No Results */}
        {!loading && totalResults === 0 && filters.query && (
          <div className="text-center py-12">
            <SearchIcon className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Results Found</h3>
            <p className="text-gray-400 mb-4">
              Try adjusting your search terms or filters
            </p>
            <Button onClick={clearFilters} variant="outline">
              Clear Filters
            </Button>
          </div>
        )}

        {/* Loading indicator */}
        {loading && page > 1 && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;