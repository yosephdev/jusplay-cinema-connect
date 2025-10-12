import { useState, useEffect } from 'react';

interface GeoLocation {
  region: string;
  loading: boolean;
  error: Error | null;
}

export function useGeoLocation() {
  const [state, setState] = useState<GeoLocation>({
    region: 'IN', // Default to India
    loading: true,
    error: null
  });

  useEffect(() => {
    const detectRegion = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        setState({
          region: data.country_code,
          loading: false,
          error: null
        });
      } catch (error) {
        setState({
          region: 'IN',
          loading: false,
          error: error instanceof Error ? error : new Error('Failed to detect region')
        });
      }
    };

    detectRegion();
  }, []);

  return state;
} 