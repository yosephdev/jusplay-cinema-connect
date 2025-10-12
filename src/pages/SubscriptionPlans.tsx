import { Check as CheckIcon } from "lucide-react";
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function SubscriptionPlans() {
  const { 
    loading, 
    error, 
    currentRegion, 
    availablePlans, 
    currentPlan 
  } = useSubscription();

  if (loading) return <div>Loading plans...</div>;
  if (error) return <div>Error loading plans: {error.message}</div>;

  return (
    <div className="container mx-auto py-12">
      <h1 className="text-4xl font-bold text-center mb-8">
        Choose Your Plan
      </h1>
      <p className="text-center mb-12 text-muted-foreground">
        Prices in {currentRegion?.currency_symbol} {currentRegion?.currency}
      </p>

      <div className="grid md:grid-cols-3 gap-8">
        {availablePlans.map((plan) => (
          <Card key={plan.id} className="p-6">
            <h2 className="text-2xl font-bold mb-4 capitalize">
              {plan.tier_level}
            </h2>
            <p className="text-3xl font-bold mb-6">
              {currentRegion?.currency_symbol}{plan.price}
              <span className="text-sm font-normal text-muted-foreground">
                /{plan.validity_days === 30 ? 'month' : 
                  plan.validity_days === 7 ? 'week' : 'day'}
              </span>
            </p>

            <ul className="mb-6 space-y-2">
              {plan.features.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                  <CheckIcon className="mr-2 h-4 w-4 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>

            <Button 
              className="w-full" 
              variant={currentPlan?.id === plan.id ? 'outline' : 'default'}
            >
              {currentPlan?.id === plan.id ? 'Current Plan' : 'Choose Plan'}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
} 