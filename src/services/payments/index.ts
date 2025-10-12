import { loadStripe } from '@stripe/stripe-js';
import { supabase } from '@/lib/supabase';
import { config } from '@/config/environment';

interface PaymentMethod {
  type: 'card' | 'mobile_money' | 'carrier' | 'upi';
  provider: string;
  details: any;
}

export class PaymentService {
  static async initializePayment(
    amount: number,
    currency: string,
    method: PaymentMethod
  ) {
    try {
      switch (method.type) {
        case 'mobile_money':
          return await this.processMobileMoney(amount, currency, method.details);
        case 'carrier':
          return await this.processCarrierBilling(amount, method.details);
        case 'upi':
          return await this.processUPIPayment(amount, method.details);
        case 'card':
        default:
          return await this.processCardPayment(amount, currency, method.details);
      }
    } catch (error) {
      console.error('Payment initialization failed:', error);
      throw error;
    }
  }

  private static async processMobileMoney(amount: number, currency: string, details: any) {
    const { phoneNumber, provider } = details;

    switch (provider.toLowerCase()) {
      case 'mpesa':
        const response = await fetch('/api/mpesa/stkPush', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phoneNumber,
            amount,
            shortcode: config.payments.mpesa.shortcode,
            passkey: config.payments.mpesa.passkey
          })
        });
        return await response.json();

      // Add other mobile money providers
      default:
        throw new Error(`Unsupported mobile money provider: ${provider}`);
    }
  }

  private static async processCarrierBilling(amount: number, details: any) {
    const { carrier, phoneNumber } = details;

    // Verify carrier bundle
    const { data: bundle } = await supabase
      .from('carrier_bundles')
      .select('*')
      .eq('carrier_id', carrier)
      .eq('price', amount)
      .single();

    if (!bundle) {
      throw new Error('Invalid carrier bundle');
    }

    // Initialize carrier billing
    const response = await fetch('/api/carrier/charge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        carrier,
        phoneNumber,
        bundleId: bundle.id
      })
    });

    return await response.json();
  }

  private static async processUPIPayment(amount: number, details: any) {
    const { upiId } = details;

    const response = await fetch('/api/upi/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount,
        upiId,
        merchantId: config.payments.stripe.publicKey
      })
    });

    return await response.json();
  }

  private static async processCardPayment(amount: number, currency: string, details: any) {
    const stripe = await loadStripe(config.payments.stripe.publicKey);
    
    const { data: paymentIntent } = await supabase.functions.invoke('create-payment-intent', {
      body: { amount, currency }
    });

    return stripe.confirmCardPayment(paymentIntent.client_secret, {
      payment_method: {
        card: details.card,
        billing_details: details.billingDetails
      }
    });
  }
} 