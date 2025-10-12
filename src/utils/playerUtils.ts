export interface WatchProgressData {
  id: string;
  mediaType: 'movie' | 'tv';
  progress: number;
  timestamp: number;
  duration: number;
  season?: number;
  episode?: number;
  currentTime: number;
}

export interface PlayerEvent {
  type: 'PLAYER_EVENT';
  data: {
    event: 'timeupdate' | 'play' | 'pause' | 'ended' | 'seeked';
    currentTime: number;
    duration: number;
    progress: number;
    id: string;
    mediaType: 'movie' | 'tv';
    season?: number;
    episode?: number;
    timestamp: number;
  };
}

export const predefinedColors = {
  default: '0dcaf0',
  netflix: 'e50914',
  youtube: 'ff0000',
  twitch: '9146ff',
  discord: '5865f2',
  spotify: '1ed760',
  orange: 'ff6b00',
  pink: 'e91e63'
};

// Utility function to get saved progress
export const getSavedProgress = (
  tmdbId: string | number, 
  mediaType: 'movie' | 'tv', 
  season?: number, 
  episode?: number
): WatchProgressData | null => {
  const storageKey = `watch_progress_${mediaType}_${tmdbId}${mediaType === 'tv' ? `_s${season}_e${episode}` : ''}`;
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : null;
};

// Utility function to clear progress
export const clearProgress = (
  tmdbId: string | number, 
  mediaType: 'movie' | 'tv', 
  season?: number, 
  episode?: number
) => {
  const storageKey = `watch_progress_${mediaType}_${tmdbId}${mediaType === 'tv' ? `_s${season}_e${episode}` : ''}`;
  localStorage.removeItem(storageKey);
};

// Utility function to save progress to Railway database
export const saveProgressToDatabase = async (progressData: WatchProgressData, userId: string) => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    await fetch('http://localhost:4000/api/watch-progress', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...progressData,
        userId
      }),
    });
  } catch (error) {
    console.error('Failed to save progress to database:', error);
  }
};

// Generate embed URL for Vidking player
export const buildVidkingEmbedUrl = (
  tmdbId: string | number,
  mediaType: 'movie' | 'tv',
  options: {
    season?: number;
    episode?: number;
    color?: string;
    autoPlay?: boolean;
    nextEpisode?: boolean;
    episodeSelector?: boolean;
    progress?: number;
  } = {}
) => {
  const baseUrl = 'https://www.vidking.net/embed';
  let url = '';

  if (mediaType === 'movie') {
    url = `${baseUrl}/movie/${tmdbId}`;
  } else {
    url = `${baseUrl}/tv/${tmdbId}/${options.season || 1}/${options.episode || 1}`;
  }

  const params = new URLSearchParams();
  
  // Add color parameter
  if (options.color) {
    const colorValue = predefinedColors[options.color as keyof typeof predefinedColors] || options.color;
    params.append('color', colorValue.replace('#', ''));
  }

  // Add feature parameters
  if (options.autoPlay) params.append('autoPlay', 'true');
  if (options.nextEpisode && mediaType === 'tv') params.append('nextEpisode', 'true');
  if (options.episodeSelector && mediaType === 'tv') params.append('episodeSelector', 'true');
  if (options.progress && options.progress > 0) params.append('progress', options.progress.toString());

  return params.toString() ? `${url}?${params.toString()}` : url;
};