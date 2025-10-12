import { RefObject } from 'react';
import { QualitySelector } from './QualitySelector';

interface VideoControlsProps {
  videoRef: RefObject<HTMLVideoElement>;
  isBuffering: boolean;
  quality: string;
  onQualityChange: (quality: string) => void;
  availableQualities: string[];
}

export const VideoControls = ({ 
  videoRef, 
  isBuffering, 
  quality, 
  onQualityChange, 
  availableQualities 
}: VideoControlsProps) => {
  return (
    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => videoRef.current?.paused ? videoRef.current?.play() : videoRef.current?.pause()}
            className="text-white hover:text-primary"
          >
            {videoRef.current?.paused ? '▶️' : '⏸️'}
          </button>
          <QualitySelector
            current={quality}
            options={availableQualities}
            onChange={onQualityChange}
          />
        </div>
      </div>
    </div>
  );
}; 