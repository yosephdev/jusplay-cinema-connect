import { useEffect } from 'react';

interface NetworkDetectorProps {
  onSpeedChange: (speed: number) => void;
}

export const NetworkDetector = ({ onSpeedChange }: NetworkDetectorProps) => {
  useEffect(() => {
    const connection = (navigator as any).connection;
    if (connection) {
      const updateSpeed = () => {
        onSpeedChange(connection.downlink);
      };
      connection.addEventListener('change', updateSpeed);
      updateSpeed();
      return () => connection.removeEventListener('change', updateSpeed);
    }
  }, [onSpeedChange]);

  return null;
}; 