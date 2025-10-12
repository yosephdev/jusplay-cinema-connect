import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

interface UserPreferences {
  downloadQuality: string;
  downloadOnWifiOnly: boolean;
  dataSaverMode: boolean;
  autoPlayVideo: boolean;
  preferredQuality: string;
}

export function useUserPreferences() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences>({
    downloadQuality: 'standard',
    downloadOnWifiOnly: true,
    dataSaverMode: true,
    autoPlayVideo: false,
    preferredQuality: 'auto'
  });

  useEffect(() => {
    if (user) {
      supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single()
        .then(({ data }) => {
          if (data) {
            setPreferences(data);
          }
        });
    }
  }, [user]);

  return preferences;
} 