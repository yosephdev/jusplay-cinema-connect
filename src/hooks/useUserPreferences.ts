import { useState, useEffect } from 'react';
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
      // TODO: Fetch user preferences from Railway database
      // For now, using default preferences
      const storedPreferences = localStorage.getItem(`preferences_${user.id}`);
      if (storedPreferences) {
        setPreferences(JSON.parse(storedPreferences));
      }
    }
  }, [user]);

  return preferences;
} 