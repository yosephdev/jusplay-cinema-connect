interface RegionPricing {
  currency: string;
  basicPrice: number;
  standardPrice: number;
  premiumPrice: number;
  symbol: string;
}

export const REGION_PRICING: { [key: string]: RegionPricing } = {
  'IN': { // India
    currency: 'INR',
    basicPrice: 149,    // ~$1.80
    standardPrice: 199, // ~$2.40
    premiumPrice: 449,  // ~$5.40
    symbol: '₹'
  },
  'NG': { // Nigeria
    currency: 'NGN',
    basicPrice: 1200,   // ~$1.50
    standardPrice: 2400, // ~$3.00
    premiumPrice: 3600, // ~$4.50
    symbol: '₦'
  },
  // Add more regions as needed
}; 