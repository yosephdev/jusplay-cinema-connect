import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import NavBar from "@/components/NavBar";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tmdbService, Movie, TVShow } from "@/services/tmdb";
import { Play, Star, Calendar, TrendingUp, Trophy, Clock } from "lucide-react";

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  
  // State for different content categories
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [topRatedMovies, setTopRatedMovies] = useState<Movie[]>([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState<Movie[]>([]);
  const [popularTVShows, setPopularTVShows] = useState<TVShow[]>([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load content for everyone
    if (!loading) {
      loadContent();
    }
  }, [loading]);

  const loadContent = async () => {
    try {
      setContentLoading(true);
      setError(null);

      // Fetch multiple categories in parallel
      const [popularMoviesData, topRatedMoviesData, nowPlayingMoviesData, popularTVData] = await Promise.all([
        tmdbService.getPopularMovies(),
        tmdbService.getTopRatedMovies(),
        tmdbService.getNowPlayingMovies(),
        tmdbService.getPopularTVShows()
      ]);

      setPopularMovies(popularMoviesData.results.slice(0, 12));
      setTopRatedMovies(topRatedMoviesData.results.slice(0, 12));
      setNowPlayingMovies(nowPlayingMoviesData.results.slice(0, 12));
      setPopularTVShows(popularTVData.results.slice(0, 12));
    } catch (err) {
      console.error('Error loading content:', err);
      
      // If TMDB fails, show sample content with instructions
      setError('TMDB API issue detected. Please check your API key configuration.');
      
      // Set sample movie data so the UI still works
      const sampleMovies: Movie[] = [
        {
          id: 299534,
          title: "Avengers: Endgame",
          overview: "Sample movie from TMDB. Configure your API key to see real content.",
          poster_path: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
          backdrop_path: "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
          release_date: "2019-04-24",
          vote_average: 8.3,
          vote_count: 20000,
          genre_ids: [28, 12, 878],
          adult: false,
          original_language: "en",
          original_title: "Avengers: Endgame",
          popularity: 80.0,
          video: false
        }
      ];
      
      setPopularMovies(sampleMovies);
      setTopRatedMovies(sampleMovies);
      setNowPlayingMovies(sampleMovies);
    } finally {
      setContentLoading(false);
    }
  };

  const handleMovieClick = (movieId: number, mediaType: 'movie' | 'tv' = 'movie') => {
    if (!user) {
      navigate('/auth'); // Optionally, you can show a modal instead
      return;
    }
    if (mediaType === 'movie') {
      navigate(`/movie/${movieId}`);
    } else {
      navigate(`/tv/${movieId}`);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).getFullYear();
  };

  const ContentCard: React.FC<{ 
    item: Movie | TVShow; 
    mediaType: 'movie' | 'tv';
    onClick: () => void;
  }> = ({ item, mediaType, onClick }) => {
    const title = mediaType === 'movie' ? (item as Movie).title : (item as TVShow).name;
    const releaseDate = mediaType === 'movie' ? (item as Movie).release_date : (item as TVShow).first_air_date;
    
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="cursor-pointer"
      >
        <Card className="overflow-hidden group">
          <div className="relative">
            <img
              src={tmdbService.getPosterUrl(item.poster_path, 'w342')}
              alt={title}
              className="w-full aspect-[2/3] object-cover transition-transform group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button
                size="lg"
                onClick={onClick}
                className="bg-primary/90 hover:bg-primary"
              >
                <Play className="w-5 h-5 mr-2" />
                Watch Now
              </Button>
            </div>
            <div className="absolute top-2 right-2">
              <Badge className="bg-black/80 text-white">
                <Star className="w-3 h-3 mr-1" />
                {item.vote_average.toFixed(1)}
              </Badge>
            </div>
          </div>
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-2 line-clamp-2">{title}</h3>
            <div className="flex items-center text-sm text-muted-foreground mb-2">
              <Calendar className="w-4 h-4 mr-1" />
              {formatDate(releaseDate)}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-3">
              {item.overview || 'No description available.'}
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main className="container pt-24 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Hero Section */}
          <div className="text-center mb-8">
            <h1 className="text-4xl lg:text-6xl font-bold mb-4">
              Welcome to <span className="text-primary">JusPlay</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-6">
              Stream the latest movies and TV shows with our premium video player
            </p>
          </div>

          {contentLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading amazing content...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="max-w-2xl mx-auto">
                <p className="text-destructive mb-4">{error}</p>
                <div className="bg-muted p-6 rounded-lg text-left">
                  <h3 className="font-bold mb-2">🔧 How to fix TMDB API issues:</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Go to <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer" className="text-primary underline">TMDB API Settings</a></li>
                    <li>Copy your <strong>API Key</strong> (32-character string, not the Bearer token)</li>
                    <li>Update your <code>.env</code> file: <code>VITE_TMDB_API_KEY=your_32_char_api_key</code></li>
                    <li>Restart the development server</li>
                  </ol>
                  <p className="mt-4 text-xs text-muted-foreground">
                    Sample content is shown below while you configure the API key.
                  </p>
                </div>
                <Button onClick={loadContent} className="mt-4">
                  Retry with API Key
                </Button>
              </div>
            </div>
          ) : (
            <Tabs defaultValue="popular" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="popular" className="flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Popular Movies
                </TabsTrigger>
                <TabsTrigger value="toprated" className="flex items-center">
                  <Trophy className="w-4 h-4 mr-2" />
                  Top Rated
                </TabsTrigger>
                <TabsTrigger value="nowplaying" className="flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Now Playing
                </TabsTrigger>
                <TabsTrigger value="tvshows" className="flex items-center">
                  <Play className="w-4 h-4 mr-2" />
                  TV Shows
                </TabsTrigger>
              </TabsList>

              <TabsContent value="popular" className="mt-8">
                <h2 className="text-2xl font-bold mb-6">Popular Movies</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {popularMovies.map((movie) => (
                    <ContentCard
                      key={movie.id}
                      item={movie}
                      mediaType="movie"
                      onClick={() => handleMovieClick(movie.id, 'movie')}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="toprated" className="mt-8">
                <h2 className="text-2xl font-bold mb-6">Top Rated Movies</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {topRatedMovies.map((movie) => (
                    <ContentCard
                      key={movie.id}
                      item={movie}
                      mediaType="movie"
                      onClick={() => handleMovieClick(movie.id, 'movie')}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="nowplaying" className="mt-8">
                <h2 className="text-2xl font-bold mb-6">Now Playing</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {nowPlayingMovies.map((movie) => (
                    <ContentCard
                      key={movie.id}
                      item={movie}
                      mediaType="movie"
                      onClick={() => handleMovieClick(movie.id, 'movie')}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="tvshows" className="mt-8">
                <h2 className="text-2xl font-bold mb-6">Popular TV Shows</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {popularTVShows.map((show) => (
                    <ContentCard
                      key={show.id}
                      item={show}
                      mediaType="tv"
                      onClick={() => handleMovieClick(show.id, 'tv')}
                    />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default Index;