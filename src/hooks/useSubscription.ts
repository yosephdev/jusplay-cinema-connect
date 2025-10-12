import { useState, useEffect } from 'react';
import { SubscriptionService } from '@/services/subscription';
import { useAuth } from '@/hooks/useAuth';
import { Database } from '@/types/database';

type SubscriptionPlan = Database['public']['Tables']['subscription_plans']['Row'];
type Region = Database['public']['Tables']['regions']['Row'];

export function useSubscription() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [currentRegion, setCurrentRegion] = useState<Region | null>(null);
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan | null>(null);
  const [userPreferences, setUserPreferences] = useState<Database['public']['Tables']['user_preferences']['Row'] | null>(null);

  useEffect(() => {
    const initializeSubscription = async () => {
      try {
        setLoading(true);
        
        // Get user's region
        const region = await SubscriptionService.getRegionByIP();
        setCurrentRegion(region);

        // Get available plans for region
        const plans = await SubscriptionService.getPlansForRegion(region.id);
        setAvailablePlans(plans);

        if (user) {
          // Get user's current subscription
          const subscription = await SubscriptionService.getCurrentSubscription(user.id);
          if (subscription) {
            setCurrentPlan(subscription.subscription_plans);
          }

          // Get user preferences
          const preferences = await SubscriptionService.getUserPreferences(user.id);
          setUserPreferences(preferences);
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    initializeSubscription();
  }, [user]);

  const updatePreferences = async (newPreferences: Partial<Database['public']['Tables']['user_preferences']['Row']>) => {
    if (!user) return;

    try {
      await SubscriptionService.updateUserPreferences(user.id, newPreferences);
      setUserPreferences(prev => prev ? { ...prev, ...newPreferences } : null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update preferences'));
    }
  };

  return {
    loading,
    error,
    currentRegion,
    availablePlans,
    currentPlan,
    userPreferences,
    updatePreferences
  };
} 