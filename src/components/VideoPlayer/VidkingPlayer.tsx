import React, { useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  WatchProgressData, 
  PlayerEvent, 
  predefinedColors,
  buildVidkingEmbedUrl,
  getSavedProgress,
  saveProgressToDatabase
} from '@/utils/playerUtils';

interface VidkingPlayerProps {
  tmdbId: string | number;
  mediaType: 'movie' | 'tv';
  season?: number;
  episode?: number;
  title: string;
  color?: string;
  autoPlay?: boolean;
  nextEpisode?: boolean;
  episodeSelector?: boolean;
  progress?: number;
  onProgressUpdate?: (data: WatchProgressData) => void;
  onPlayerEvent?: (event: PlayerEvent) => void;
}

export const VidkingPlayer: React.FC<VidkingPlayerProps> = ({
  tmdbId,
  mediaType,
  season,
  episode,
  title,
  color = 'default',
  autoPlay = false,
  nextEpisode = false,
  episodeSelector = false,
  progress = 0,
  onProgressUpdate,
  onPlayerEvent
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentProgress, setCurrentProgress] = useState(progress);
  const { toast } = useToast();

  // Build the embed URL using the utility function
  const embedUrl = buildVidkingEmbedUrl(tmdbId, mediaType, {
    season,
    episode,
    color,
    autoPlay,
    nextEpisode,
    episodeSelector,
    progress
  });

  // Listen for messages from the player
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Verify origin for security
      if (event.origin !== 'https://www.vidking.net') {
        return;
      }

      try {
        let data;
        if (typeof event.data === 'string') {
          data = JSON.parse(event.data);
        } else {
          data = event.data;
        }

        if (data.type === 'PLAYER_EVENT') {
          const progressData: WatchProgressData = {
            id: data.data.id,
            mediaType: data.data.mediaType,
            progress: data.data.progress,
            timestamp: data.data.timestamp,
            duration: data.data.duration,
            currentTime: data.data.currentTime,
            season: data.data.season,
            episode: data.data.episode
          };

          setCurrentProgress(data.data.progress);

          // Call callbacks
          if (onProgressUpdate) {
            onProgressUpdate(progressData);
          }
          if (onPlayerEvent) {
            onPlayerEvent(data);
          }

          // Save progress to localStorage
          const storageKey = `watch_progress_${mediaType}_${tmdbId}${mediaType === 'tv' ? `_s${season}_e${episode}` : ''}`;
          localStorage.setItem(storageKey, JSON.stringify(progressData));

          // Show toast for major events
          if (data.data.event === 'ended') {
            toast({
              title: "Playback Complete",
              description: `Finished watching ${title}`,
            });
          }
        }
      } catch (error) {
        console.error('Error parsing player message:', error);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [tmdbId, mediaType, season, episode, title, onProgressUpdate, onPlayerEvent, toast]);

  const handleIframeLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setError('Failed to load video player. Please try again.');
    toast({
      title: "Player Error",
      description: "Failed to load video player. Please check your connection.",
      variant: "destructive",
    });
  };

  // Generate embed code for sharing
  const generateEmbedCode = () => {
    return `<iframe src="${embedUrl}" width="100%" height="600" frameborder="0" allowfullscreen></iframe>`;
  };

  return (
    <Card className="w-full">
      <div className="relative w-full" style={{ paddingBottom: '56.25%' /* 16:9 aspect ratio */ }}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Loading player...</p>
            </div>
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <div className="text-center p-4">
              <p className="text-sm text-destructive mb-2">{error}</p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setError(null);
                  setIsLoading(true);
                  if (iframeRef.current) {
                    iframeRef.current.src = embedUrl;
                  }
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        <iframe
          ref={iframeRef}
          src={embedUrl}
          className="absolute inset-0 w-full h-full rounded-lg"
          frameBorder="0"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          title={`${title} - Video Player`}
        />
      </div>
      
      {/* Player Info */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-lg">{title}</h3>
          <div className="flex gap-2">
            <Badge variant="secondary">
              {mediaType === 'movie' ? 'Movie' : `S${season}E${episode}`}
            </Badge>
            {currentProgress > 0 && (
              <Badge variant="outline">
                {Math.round(currentProgress)}% watched
              </Badge>
            )}
          </div>
        </div>
        
        {/* Progress bar */}
        {currentProgress > 0 && (
          <div className="w-full bg-muted rounded-full h-2 mb-3">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300" 
              style={{ width: `${currentProgress}%` }}
            />
          </div>
        )}

        {/* Additional info */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>TMDB ID: {tmdbId}</span>
          <span>Color: {color}</span>
          {autoPlay && <span>AutoPlay: On</span>}
        </div>
      </div>
    </Card>
  );
};

export default VidkingPlayer;