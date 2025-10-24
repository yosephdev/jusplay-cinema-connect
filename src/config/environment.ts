// Environment configuration
// This file provides type-safe access to environment variables

export const config = {
  payments: {
    stripe: {
      publicKey: import.meta.env.VITE_STRIPE_PUBLIC_KEY || '',
    },
    mpesa: {
      shortcode: import.meta.env.VITE_MPESA_SHORTCODE || '',
      passkey: import.meta.env.VITE_MPESA_PASSKEY || '',
    },
  },
  tmdb: {
    apiKey: import.meta.env.VITE_TMDB_API_KEY || '',
    accessToken: import.meta.env.VITE_TMDB_ACCESS_TOKEN || '',
  },
  railway: {
    databaseUrl: import.meta.env.VITE_RAILWAY_DATABASE_URL || '',
  },
} as const;
