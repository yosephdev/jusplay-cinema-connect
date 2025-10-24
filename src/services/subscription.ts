import { Database } from '@/types/database';

type Region = Database['public']['Tables']['regions']['Row'];
type SubscriptionPlan = Database['public']['Tables']['subscription_plans']['Row'];
type UserPreferences = Database['public']['Tables']['user_preferences']['Row'];

// Mock data for regions
const MOCK_REGIONS: Region[] = [
  {
    id: 'et',
    country_name: 'Ethiopia',
    currency: 'ETB',
    currency_symbol: 'Br'
  },
  {
    id: 'us',
    country_name: 'United States',
    currency: 'USD',
    currency_symbol: '$'
  }
];

// Mock subscription plans
const MOCK_PLANS: SubscriptionPlan[] = [
  {
    id: 'et-mobile',
    region_id: 'et',
    tier_level: 'mobile',
    price: 29,
    features: {
      features: ['Mobile viewing', 'Basic quality', '1 screen']
    },
    download_quality: '480p',
    streaming_quality: '480p',
    concurrent_streams: 1,
    mobile_only: true,
    validity_days: 30
  },
  {
    id: 'et-basic',
    region_id: 'et',
    tier_level: 'basic',
    price: 99,
    features: {
      features: ['HD quality', '2 screens', 'Download']
    },
    download_quality: '720p',
    streaming_quality: '720p',
    concurrent_streams: 2,
    mobile_only: false,
    validity_days: 30
  },
  {
    id: 'et-premium',
    region_id: 'et',
    tier_level: 'premium',
    price: 149,
    features: {
      features: ['4K quality', '4 screens', 'Unlimited downloads']
    },
    download_quality: '1080p',
    streaming_quality: '4K',
    concurrent_streams: 4,
    mobile_only: false,
    validity_days: 30
  }
];

export class SubscriptionService {
  /**
   * Get user's region based on IP address
   * In production, this would use a geolocation API
   */
  static async getRegionByIP(): Promise<Region> {
    // Default to Ethiopia for now
    // In production, use a service like ipapi.co or maxmind
    return MOCK_REGIONS[0];
  }

  /**
   * Get all subscription plans available for a region
   */
  static async getPlansForRegion(regionId: string): Promise<SubscriptionPlan[]> {
    return MOCK_PLANS.filter(plan => plan.region_id === regionId);
  }

  /**
   * Get user's current subscription
   * Returns null if no active subscription
   */
  static async getCurrentSubscription(userId: string): Promise<{
    subscription_plans: SubscriptionPlan;
  } | null> {
    // In production, query the database for active subscription
    // For now, return null (no subscription)
    return null;
  }

  /**
   * Get user preferences
   */
  static async getUserPreferences(userId: string): Promise<UserPreferences | null> {
    // In production, query the database
    // For now, return default preferences
    return {
      user_id: userId,
      auto_play_video: true,
      data_saver_mode: false,
      preferred_quality: '720p',
      download_on_wifi_only: true
    };
  }

  /**
   * Update user preferences
   */
  static async updateUserPreferences(
    userId: string,
    preferences: Partial<UserPreferences>
  ): Promise<void> {
    // In production, update the database
    console.log('Updating preferences for user:', userId, preferences);
  }

  /**
   * Get all regions
   */
  static async getAllRegions(): Promise<Region[]> {
    return MOCK_REGIONS;
  }

  /**
   * Create or update a subscription
   */
  static async createSubscription(
    userId: string,
    planId: string
  ): Promise<void> {
    // In production, create subscription in database and process payment
    console.log('Creating subscription for user:', userId, 'plan:', planId);
  }
}
