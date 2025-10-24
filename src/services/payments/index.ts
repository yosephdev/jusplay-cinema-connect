import { loadStripe, StripeCardElement, StripeCardNumberElement } from '@stripe/stripe-js';
import { config } from '../../config/environment';

type MobileMoneyDetails = {
  phoneNumber: string;
  provider: string;
};

type CarrierDetails = {
  carrier: string;
  phoneNumber: string;
};

type UPIDetails = {
  upiId: string;
};

type CardDetails = {
  card: StripeCardElement | StripeCardNumberElement | { token: string };
  billingDetails?: Record<string, unknown>;
};

type PaymentMethod =
  | { type: 'mobile_money'; provider: string; details: MobileMoneyDetails }
  | { type: 'carrier'; provider: string; details: CarrierDetails }
  | { type: 'upi'; provider: string; details: UPIDetails }
  | { type: 'card'; provider: string; details: CardDetails };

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

  private static async processMobileMoney(amount: number, currency: string, details: MobileMoneyDetails) {
    const { phoneNumber, provider } = details;

    switch (provider.toLowerCase()) {
      case 'mpesa': {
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
      }

      // Add other mobile money providers
      default:
        throw new Error(`Unsupported mobile money provider: ${provider}`);
    }
  }

  private static async processCarrierBilling(amount: number, details: CarrierDetails) {
    const { carrier, phoneNumber } = details;

    // TODO: Verify carrier bundle from Railway database
    // For now, proceed with carrier billing
    const response = await fetch('/api/carrier/charge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        carrier,
        phoneNumber,
        amount
      })
    });

    return await response.json();
  }

  private static async processUPIPayment(amount: number, details: UPIDetails) {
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

  private static async processCardPayment(amount: number, currency: string, details: CardDetails) {
    const stripe = await loadStripe(config.payments.stripe.publicKey);
    
    // TODO: Create payment intent via your Railway API endpoint
    const response = await fetch('/api/payments/create-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency })
    });
    
    const { clientSecret } = await response.json();

    return stripe?.confirmCardPayment(clientSecret, {
      payment_method: {
        card: details.card,
        billing_details: details.billingDetails
      }
    });
  }
} 