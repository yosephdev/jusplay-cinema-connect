import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { tmdbService, MovieDetails, Credits, Videos } from '@/services/tmdb';
import VidkingPlayer from '@/components/VideoPlayer/VidkingPlayer';
import { WatchProgressData } from '@/utils/playerUtils';
import { 
  Play, 
  Plus, 
  Heart, 
  Star, 
  Clock, 
  Calendar, 
  Users, 
  Globe,
  ArrowLeft,
  Youtube
} from 'lucide-react';

const MovieDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [credits, setCredits] = useState<Credits | null>(null);
  const [videos, setVideos] = useState<Videos | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPlayer, setShowPlayer] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [savedProgress, setSavedProgress] = useState<WatchProgressData | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchMovieData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch movie details, credits, and videos in parallel
        const [movieData, creditsData, videosData] = await Promise.all([
          tmdbService.getMovieDetails(parseInt(id)),
          tmdbService.getMovieCredits(parseInt(id)),
          tmdbService.getMovieVideos(parseInt(id))
        ]);

        setMovie(movieData);
        setCredits(creditsData);
        setVideos(videosData);

        // Check if movie is in favorites
        await checkFavoriteStatus(parseInt(id));

        // Load saved progress
        const progress = JSON.parse(
          localStorage.getItem(`watch_progress_movie_${id}`) || 'null'
        );
        setSavedProgress(progress);

      } catch (err) {
        console.error('Error fetching movie data:', err);
        setError('Failed to load movie details. Please try again.');
        toast({
          title: "Error",
          description: "Failed to load movie details",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [id, toast]);

  const checkFavoriteStatus = async (movieId: number) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`http://localhost:4000/api/favorites/check/${movieId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setIsFavorite(data.isFavorite);
      }
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!movie || !user) return;

    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch('http://localhost:4000/api/favorites', {
        method: isFavorite ? 'DELETE' : 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tmdbId: movie.id,
          mediaType: 'movie',
          title: movie.title,
          posterPath: movie.poster_path,
        }),
      });

      if (response.ok) {
        setIsFavorite(!isFavorite);
        toast({
          title: isFavorite ? "Removed from favorites" : "Added to favorites",
          description: `${movie.title} ${isFavorite ? 'removed from' : 'added to'} your watchlist`,
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast({
        title: "Error",
        description: "Failed to update favorites",
        variant: "destructive",
      });
    }
  };

  const handleProgressUpdate = (progressData: WatchProgressData) => {
    setSavedProgress(progressData);
    
    // Save to database as well
    if (user) {
      saveProgressToDatabase(progressData);
    }
  };

  const saveProgressToDatabase = async (progressData: WatchProgressData) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      await fetch('http://localhost:4000/api/watch-progress', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(progressData),
      });
    } catch (error) {
      console.error('Failed to save progress to database:', error);
    }
  };

  const getTrailerUrl = () => {
    if (!videos?.results) return null;
    
    const trailer = videos.results.find(
      video => video.type === 'Trailer' && video.site === 'YouTube'
    );
    
    return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
  };

  const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-muted-foreground">Loading movie details...</p>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || 'Movie not found'}</p>
          <Button onClick={() => navigate('/')}>
            Go Back Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative">
        {movie.backdrop_path && (
          <div className="absolute inset-0 z-0">
            <img
              src={tmdbService.getBackdropUrl(movie.backdrop_path, 'original')}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/60" />
          </div>
        )}

        <div className="relative z-10 container mx-auto px-4 py-8">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4 text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Poster */}
            <div className="flex-shrink-0">
              <Card className="w-80 bg-background/80 backdrop-blur">
                <img
                  src={tmdbService.getPosterUrl(movie.poster_path, 'w500')}
                  alt={movie.title}
                  className="w-full rounded-lg"
                />
              </Card>
            </div>

            {/* Movie Info */}
            <div className="flex-1 text-white">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-4xl lg:text-6xl font-bold mb-4">{movie.title}</h1>
                
                {movie.tagline && (
                  <p className="text-xl text-gray-300 mb-4 italic">{movie.tagline}</p>
                )}

                {/* Metadata */}
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="flex items-center">
                    <Star className="w-5 h-5 text-yellow-400 mr-1" />
                    <span>{movie.vote_average.toFixed(1)}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 mr-1" />
                    <span>{formatRuntime(movie.runtime)}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 mr-1" />
                    <span>{formatDate(movie.release_date)}</span>
                  </div>

                  <div className="flex items-center">
                    <Globe className="w-5 h-5 mr-1" />
                    <span>{movie.original_language.toUpperCase()}</span>
                  </div>
                </div>

                {/* Genres */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {movie.genres.map((genre) => (
                    <Badge key={genre.id} variant="secondary">
                      {genre.name}
                    </Badge>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-4 mb-6">
                  <Button
                    size="lg"
                    onClick={() => setShowPlayer(true)}
                    className="bg-primary hover:bg-primary/90"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    {savedProgress ? `Continue (${Math.round(savedProgress.progress)}%)` : 'Watch Now'}
                  </Button>

                  <Button
                    size="lg"
                    variant="outline"
                    onClick={toggleFavorite}
                    className="border-white text-white hover:bg-white/20"
                  >
                    <Heart className={`w-5 h-5 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
                    {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                  </Button>

                  {getTrailerUrl() && (
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={() => window.open(getTrailerUrl(), '_blank')}
                      className="border-white text-white hover:bg-white/20"
                    >
                      <Youtube className="w-5 h-5 mr-2" />
                      Watch Trailer
                    </Button>
                  )}
                </div>

                {/* Overview */}
                <p className="text-lg text-gray-200 leading-relaxed">
                  {movie.overview}
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Player Modal */}
      {showPlayer && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <div className="w-full max-w-6xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-white text-2xl font-bold">{movie.title}</h2>
              <Button
                variant="outline"
                onClick={() => setShowPlayer(false)}
                className="text-white border-white hover:bg-white/20"
              >
                Close Player
              </Button>
            </div>
            
            <VidkingPlayer
              tmdbId={movie.id}
              mediaType="movie"
              title={movie.title}
              color="netflix"
              autoPlay={true}
              progress={savedProgress?.currentTime || 0}
              onProgressUpdate={handleProgressUpdate}
            />
          </div>
        </div>
      )}

      {/* Cast Section */}
      {credits && credits.cast.length > 0 && (
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Cast
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {credits.cast.slice(0, 12).map((actor) => (
                  <div key={actor.id} className="text-center">
                    <img
                      src={tmdbService.getProfileUrl(actor.profile_path)}
                      alt={actor.name}
                      className="w-full aspect-[2/3] object-cover rounded-lg mb-2"
                    />
                    <p className="font-semibold text-sm">{actor.name}</p>
                    <p className="text-xs text-muted-foreground">{actor.character}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default MovieDetailPage;