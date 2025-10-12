export interface Database {
  public: {
    Tables: {
      regions: {
        Row: {
          id: string
          country_name: string
          currency: string
          currency_symbol: string
        }
        Insert: {
          id: string
          country_name: string
          currency: string
          currency_symbol: string
        }
      }
      subscription_plans: {
        Row: {
          id: string
          region_id: string
          tier_level: string
          price: number
          features: {
            features: string[]
          }
          download_quality: string
          streaming_quality: string
          concurrent_streams: number
          mobile_only: boolean
          validity_days: number
        }
        Insert: {
          region_id: string
          tier_level: string
          price: number
          features: {
            features: string[]
          }
          download_quality: string
          streaming_quality: string
          concurrent_streams: number
          mobile_only: boolean
          validity_days: number
        }
      }
      user_preferences: {
        Row: {
          user_id: string
          auto_play_video: boolean
          data_saver_mode: boolean
          preferred_quality: string
          download_on_wifi_only: boolean
        }
        Insert: {
          user_id: string
          auto_play_video?: boolean
          data_saver_mode?: boolean
          preferred_quality?: string
          download_on_wifi_only?: boolean
        }
      }
      user_downloads: {
        Row: {
          id: string
          user_id: string
          content_id: string
          expires_at: string
          quality: string
          size_mb: number
        }
        Insert: {
          user_id: string
          content_id: string
          expires_at: string
          quality: string
          size_mb: number
        }
      }
    }
  }
} 