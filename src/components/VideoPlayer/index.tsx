import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { useRegion } from '@/hooks/useRegion';
import { useUserPreferences } from '@/hooks/useUserPreferences';
import { VideoControls } from './VideoControls';
import { NetworkDetector } from './NetworkDetector';

interface VideoPlayerProps {
  contentId: string;
  autoPlay?: boolean;
  startTime?: number;
}

export const VideoPlayer = ({ contentId, autoPlay = false, startTime = 0 }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { cdnEndpoint } = useRegion();
  const { dataSaverMode, preferredQuality } = useUserPreferences();
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentQuality, setCurrentQuality] = useState(preferredQuality);
  const [availableQualities, setAvailableQualities] = useState<string[]>([]);
  const [networkSpeed, setNetworkSpeed] = useState<number | null>(null);

  useEffect(() => {
    const initializePlayer = async () => {
      if (!videoRef.current) return;

      try {
        // TODO: Fetch content metadata from Railway API
        // For now, use direct manifest URL
        const manifestUrl = `${cdnEndpoint}/content/${contentId}/master.m3u8`;

        if (Hls.isSupported()) {
          const hls = new Hls({
            maxBufferSize: dataSaverMode ? 30 * 1000 * 1000 : 60 * 1000 * 1000, // 30MB or 60MB
            maxBufferLength: dataSaverMode ? 30 : 60, // 30 or 60 seconds
            enableWorker: true,
            lowLatencyMode: true,
            progressive: true,
          });

          hls.loadSource(manifestUrl);
          hls.attachMedia(videoRef.current);

          hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
            setAvailableQualities(data.levels.map(level => level.height.toString()));
            
            // Auto select quality based on network conditions
            if (dataSaverMode) {
              hls.currentLevel = 0; // Lowest quality
            } else if (networkSpeed && networkSpeed < 2) {
              hls.currentLevel = 1; // Low quality
            } else {
              hls.currentLevel = -1; // Auto
            }

            if (autoPlay) videoRef.current?.play();
          });

          // Handle errors
          hls.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal) {
              switch (data.type) {
                case Hls.ErrorTypes.NETWORK_ERROR:
                  // Try to recover network error
                  hls.startLoad();
                  break;
                case Hls.ErrorTypes.MEDIA_ERROR:
                  hls.recoverMediaError();
                  break;
                default:
                  // Cannot recover
                  hls.destroy();
                  break;
              }
            }
          });

          return () => {
            hls.destroy();
          };
        } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
          // For Safari
          videoRef.current.src = manifestUrl;
        }
      } catch (error) {
        console.error('Error initializing video player:', error);
      }
    };

    initializePlayer();
  }, [contentId, cdnEndpoint]);

  // Track viewing progress
  useEffect(() => {
    if (!videoRef.current) return;

    const trackProgress = async () => {
      try {
        // TODO: Save viewing history to Railway database
        const progressData = {
          content_id: contentId,
          progress_seconds: Math.floor(videoRef.current?.currentTime || 0),
          total_seconds: Math.floor(videoRef.current?.duration || 0),
          quality: currentQuality,
          device_info: {
            userAgent: navigator.userAgent,
            networkType: (navigator as any).connection?.type,
            networkSpeed: networkSpeed
          }
        };
        
        // Store in localStorage for now
        localStorage.setItem(`progress_${contentId}`, JSON.stringify(progressData));
      } catch (error) {
        console.error('Error tracking progress:', error);
      }
    };

    const progressInterval = setInterval(trackProgress, 30000); // Every 30 seconds

    return () => clearInterval(progressInterval);
  }, [contentId, currentQuality, networkSpeed]);

  return (
    <div className="relative w-full aspect-video bg-black">
      <NetworkDetector onSpeedChange={setNetworkSpeed} />
      
      <video
        ref={videoRef}
        className="w-full h-full"
        playsInline
        poster={`${cdnEndpoint}/content/${contentId}/poster.jpg`}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
      />

      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="loading-spinner" />
        </div>
      )}

      <VideoControls
        videoRef={videoRef}
        isBuffering={isBuffering}
        quality={currentQuality}
        onQualityChange={setCurrentQuality}
        availableQualities={availableQualities}
      />
    </div>
  );
}; 