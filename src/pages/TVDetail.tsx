import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  Play, 
  Heart, 
  Clock, 
  Star, 
  Calendar, 
  Users 
} from 'lucide-react';
import { 
  tmdbService, 
  type TVShowDetails,
  type Season,
  type Episode,
  type Cast
} from '@/services/tmdb';
import VidkingPlayer from '@/components/VideoPlayer/VidkingPlayer';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface TVShow extends TVShowDetails {
  episode_run_time: number[];
}

const TVDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [tvShow, setTvShow] = useState<TVShow | null>(null);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [cast, setCast] = useState<Cast[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<number>(1);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [isWatching, setIsWatching] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  useEffect(() => {
    const fetchTVDetails = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const [tvData, creditsData] = await Promise.all([
          tmdbService.getTVDetails(parseInt(id)),
          tmdbService.getTVCredits(parseInt(id))
        ]);

        const tvShowData = tvData as TVShowDetails & { episode_run_time?: number[] };
        setTvShow({
          ...tvShowData,
          episode_run_time: tvShowData.episode_run_time || [45]
        });
        setCast(creditsData.cast.slice(0, 10));

        // Check if user has favorited this show
        if (user) {
          try {
            const response = await fetch(`http://localhost:4000/api/favorites/check`, {
              headers: {
                'Authorization': `Bearer ${user.access_token}`,
                'Content-Type': 'application/json'
              },
              method: 'POST',
              body: JSON.stringify({
                tmdb_id: parseInt(id),
                media_type: 'tv'
              })
            });
            
            if (response.ok) {
              const data = await response.json();
              setIsFavorite(data.isFavorite);
            }
          } catch (error) {
            console.error('Error checking favorite status:', error);
          }
        }

        // Fetch seasons
        const seasonsData = await tmdbService.getTVSeasons(parseInt(id));
        setSeasons(seasonsData.seasons.filter((season: Season) => season.season_number > 0));

      } catch (error) {
        console.error('Error fetching TV details:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load TV show details"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTVDetails();
  }, [id, user, toast]);

  useEffect(() => {
    const fetchEpisodes = async () => {
      if (!id || !selectedSeason) return;

      try {
        setLoadingEpisodes(true);
        const seasonData = await tmdbService.getTVSeasonDetails(parseInt(id), selectedSeason);
        setEpisodes(seasonData.episodes as Episode[]);
      } catch (error) {
        console.error('Error fetching episodes:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load episodes"
        });
      } finally {
        setLoadingEpisodes(false);
      }
    };

    fetchEpisodes();
  }, [id, selectedSeason, toast]);

  const handleWatchEpisode = (episode: Episode) => {
    setSelectedEpisode(episode);
    setIsWatching(true);
  };

  const handleToggleFavorite = async () => {
    if (!user || !tvShow) return;

    try {
      const response = await fetch(`http://localhost:4000/api/favorites/toggle`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tmdb_id: tvShow.id,
          media_type: 'tv',
          title: tvShow.name,
          poster_path: tvShow.poster_path,
          overview: tvShow.overview,
          vote_average: tvShow.vote_average,
          release_date: tvShow.first_air_date
        })
      });

      if (response.ok) {
        const data = await response.json();
        setIsFavorite(data.added);
        toast({
          title: data.added ? "Added to Favorites" : "Removed from Favorites",
          description: data.added 
            ? `${tvShow.name} has been added to your favorites` 
            : `${tvShow.name} has been removed from your favorites`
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-4">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Skeleton className="h-96 w-full lg:col-span-1" />
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tvShow) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">TV Show Not Found</h2>
          <Button onClick={() => navigate('/')} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <div className="p-4">
        <Button 
          onClick={() => navigate('/')} 
          variant="ghost" 
          className="text-white hover:bg-white/10 mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
      </div>

      {/* Video Player Modal */}
      {isWatching && selectedEpisode && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-6xl relative">
            <Button
              onClick={() => setIsWatching(false)}
              variant="ghost"
              className="absolute -top-12 right-0 text-white hover:bg-white/10"
            >
              Close Player
            </Button>
            <VidkingPlayer
              title={`${tvShow.name} - S${selectedSeason}E${selectedEpisode.episode_number}: ${selectedEpisode.name}`}
              tmdbId={selectedEpisode.id}
              mediaType="tv"
              season={selectedSeason}
              episode={selectedEpisode.episode_number}
            />
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto p-4">
        {/* Hero Section */}
        <div className="relative mb-8">
          {tvShow.backdrop_path && (
            <div className="absolute inset-0 opacity-30">
              <img
                src={tmdbService.getImageUrl(tvShow.backdrop_path, 'original')}
                alt={tvShow.name}
                className="w-full h-96 object-cover rounded-lg"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent rounded-lg" />
            </div>
          )}
          
          <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8">
            {/* Poster */}
            <div className="lg:col-span-1">
              <img
                src={tmdbService.getImageUrl(tvShow.poster_path)}
                alt={tvShow.name}
                className="w-full max-w-sm mx-auto rounded-lg shadow-2xl"
              />
            </div>

            {/* Details */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">{tvShow.name}</h1>
                {tvShow.tagline && (
                  <p className="text-xl text-gray-300 italic mb-4">{tvShow.tagline}</p>
                )}
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {tvShow.genres.map((genre) => (
                    <Badge key={genre.id} variant="secondary">
                      {genre.name}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-300 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>{tvShow.vote_average.toFixed(1)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(tvShow.first_air_date).getFullYear()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{tvShow.number_of_seasons} Season{tvShow.number_of_seasons > 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{tvShow.episode_run_time[0] || 45} min/episode</span>
                  </div>
                </div>

                <p className="text-gray-300 text-lg leading-relaxed mb-6">{tvShow.overview}</p>

                <div className="flex gap-4">
                  {user && (
                    <Button
                      onClick={handleToggleFavorite}
                      variant={isFavorite ? "default" : "outline"}
                      className="flex items-center gap-2"
                    >
                      <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                      {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Seasons and Episodes */}
        <Tabs defaultValue="episodes" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="episodes">Episodes</TabsTrigger>
            <TabsTrigger value="cast">Cast</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
          </TabsList>

          <TabsContent value="episodes" className="space-y-6">
            {/* Season Selector */}
            <div className="flex items-center gap-4">
              <label className="text-white font-medium">Season:</label>
              <Select value={selectedSeason.toString()} onValueChange={(value) => setSelectedSeason(parseInt(value))}>
                <SelectTrigger className="w-48 bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {seasons.map((season) => (
                    <SelectItem key={season.id} value={season.season_number.toString()}>
                      {season.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Episodes Grid */}
            {loadingEpisodes ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {episodes.map((episode) => (
                  <Card key={episode.id} className="bg-gray-800 border-gray-700 hover:bg-gray-750 transition-colors cursor-pointer">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-white text-sm">
                          Episode {episode.episode_number}
                        </CardTitle>
                        <Button
                          size="sm"
                          onClick={() => handleWatchEpisode(episode)}
                          className="h-8 w-8 p-0"
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                      </div>
                      <CardDescription className="text-gray-300 text-xs">
                        {episode.name}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {episode.still_path && (
                        <img
                          src={tmdbService.getImageUrl(episode.still_path, 'w300')}
                          alt={episode.name}
                          className="w-full h-20 object-cover rounded mb-2"
                        />
                      )}
                      <p className="text-gray-400 text-xs line-clamp-2">{episode.overview}</p>
                      <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                        <span>{episode.runtime} min</span>
                        {episode.vote_average > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{episode.vote_average.toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="cast">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {cast.map((actor) => (
                <Card key={actor.id} className="bg-gray-800 border-gray-700">
                  <CardContent className="p-4 text-center">
                    {actor.profile_path ? (
                      <img
                        src={tmdbService.getImageUrl(actor.profile_path, 'w185')}
                        alt={actor.name}
                        className="w-full h-32 object-cover rounded-lg mb-2"
                      />
                    ) : (
                      <div className="w-full h-32 bg-gray-700 rounded-lg mb-2 flex items-center justify-center">
                        <Users className="h-8 w-8 text-gray-500" />
                      </div>
                    )}
                    <h3 className="text-white font-medium text-sm">{actor.name}</h3>
                    <p className="text-gray-400 text-xs">{actor.character}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Show Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-gray-300">
                  <div>
                    <span className="font-medium text-white">Status:</span> {tvShow.status}
                  </div>
                  <div>
                    <span className="font-medium text-white">First Air Date:</span> {new Date(tvShow.first_air_date).toLocaleDateString()}
                  </div>
                  <div>
                    <span className="font-medium text-white">Last Air Date:</span> {new Date(tvShow.last_air_date).toLocaleDateString()}
                  </div>
                  <div>
                    <span className="font-medium text-white">Total Episodes:</span> {tvShow.number_of_episodes}
                  </div>
                  <div>
                    <span className="font-medium text-white">Runtime:</span> {tvShow.episode_run_time[0] || 45} minutes per episode
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Production</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-gray-300">
                  {tvShow.created_by.length > 0 && (
                    <div>
                      <span className="font-medium text-white">Created By:</span>
                      <div className="mt-1">
                        {tvShow.created_by.map((creator, index) => (
                          <span key={creator.id}>
                            {creator.name}{index < tvShow.created_by.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {tvShow.networks.length > 0 && (
                    <div>
                      <span className="font-medium text-white">Networks:</span>
                      <div className="mt-1">
                        {tvShow.networks.map((network, index) => (
                          <span key={network.id}>
                            {network.name}{index < tvShow.networks.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {tvShow.production_companies.length > 0 && (
                    <div>
                      <span className="font-medium text-white">Production Companies:</span>
                      <div className="mt-1">
                        {tvShow.production_companies.map((company, index) => (
                          <span key={company.id}>
                            {company.name}{index < tvShow.production_companies.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TVDetail;