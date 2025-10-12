import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGeoLocation } from "@/hooks/useGeoLocation";
import { REGION_PRICING } from "@/utils/pricing";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const PricingFeatures = {
  basic: {
    mobile: [
      "Mobile & Tablet Only",
      "Download & Watch Offline",
      "Data Saving Mode",
      "Pay with Mobile Money",
      "Cancel Anytime",
    ],
    quality: "SD (480p)",
    screens: 1,
  },
  standard: {
    mobile: [
      "Watch on All Devices",
      "HD Available",
      "Download & Watch Offline",
      "Family Sharing (2 screens)",
      "Pay with Mobile Money/Card",
      "Cancel Anytime",
    ],
    quality: "HD (720p)",
    screens: 2,
  },
  premium: {
    mobile: [
      "Watch on All Devices",
      "Full HD Available",
      "Download & Watch Offline",
      "Family Sharing (4 screens)",
      "Priority Support",
      "Early Access to New Releases",
      "Pay with Mobile Money/Card",
      "Cancel Anytime",
    ],
    quality: "Full HD (1080p)",
    screens: 4,
  },
};

const Pricing = () => {
  const { region } = useGeoLocation();
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const pricing = REGION_PRICING[region] || REGION_PRICING['IN']; // Default to India pricing

  const getYearlyPrice = (monthlyPrice: number) => {
    const yearlyDiscount = 0.20; // 20% discount for yearly plans
    return (monthlyPrice * 12 * (1 - yearlyDiscount)).toFixed(0);
  };

  return (
    <div className="container max-w-6xl py-24">
      <h1 className="text-4xl font-bold text-center mb-6">Choose Your Plan</h1>
      <p className="text-center mb-12 text-muted-foreground">
        Prices in {pricing.currency} · Cancel anytime · First month 50% off
      </p>

      {/* Billing Cycle Toggle */}
      <div className="flex justify-center mb-12">
        <div className="bg-secondary rounded-lg p-1">
          <Button
            variant={selectedBillingCycle === 'monthly' ? 'default' : 'ghost'}
            onClick={() => setSelectedBillingCycle('monthly')}
          >
            Monthly
          </Button>
          <Button
            variant={selectedBillingCycle === 'yearly' ? 'default' : 'ghost'}
            onClick={() => setSelectedBillingCycle('yearly')}
          >
            Yearly (Save 20%)
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {Object.entries(PricingFeatures).map(([tier, features]) => (
          <motion.div
            key={tier}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="p-6 relative overflow-hidden">
              {tier === 'premium' && (
                <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm">
                  Most Popular
                </div>
              )}
              
              <h2 className="text-2xl font-bold mb-4 capitalize">{tier}</h2>
              <div className="mb-6">
                <span className="text-3xl font-bold">
                  {pricing.symbol}
                  {selectedBillingCycle === 'monthly' 
                    ? pricing[`${tier}Price`]
                    : getYearlyPrice(pricing[`${tier}Price`])}
                </span>
                <span className="text-muted-foreground">
                  /{selectedBillingCycle === 'monthly' ? 'month' : 'year'}
                </span>
              </div>

              <div className="space-y-4 mb-6">
                <p className="font-medium">Video Quality: {features.quality}</p>
                <p className="font-medium">Screens: {features.screens}</p>
                {features.mobile.map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <Button className="w-full" size="lg">
                Start {tier} Plan
              </Button>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Additional Features */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-center mb-8">Why Choose Us?</h2>
        <div className="grid md:grid-cols-4 gap-8">
          {[
            {
              title: "Data Saving",
              description: "Save up to 70% data with our optimized streaming"
            },
            {
              title: "Flexible Payments",
              description: "Pay with mobile money, cards, or carrier billing"
            },
            {
              title: "Watch Offline",
              description: "Download movies & shows to watch offline"
            },
            {
              title: "Local Content",
              description: "Enjoy movies and shows in your language"
            }
          ].map((feature) => (
            <div key={feature.title} className="text-center">
              <h3 className="font-bold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Pricing;