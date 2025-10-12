import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface RegionData {
  cdnEndpoint: string;
  currency: string;
  symbol: string;
  language: string;
}

export function useRegion() {
  const [region, setRegion] = useState<RegionData>({
    cdnEndpoint: 'https://cdn.default.com',
    currency: 'USD',
    symbol: '$',
    language: 'en'
  });

  useEffect(() => {
    const getRegionData = async () => {
      const { data } = await supabase
        .from('regions')
        .select('*')
        .single();

      if (data) {
        setRegion(data);
      }
    };

    getRegionData();
  }, []);

  return region;
} 