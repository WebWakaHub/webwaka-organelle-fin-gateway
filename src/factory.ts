/**
 * Payment Gateway Factory
 * WebWaka Organelle Layer - Finance Domain
 */

import {
  IPaymentGateway,
  IWebhookHandler,
  IPaymentGatewayFactory,
  GatewayConfig
} from './interfaces';
import { PaystackGateway, PaystackWebhookHandler } from './paystack';
import { FlutterwaveGateway, FlutterwaveWebhookHandler } from './flutterwave';

/**
 * Factory for creating payment gateway instances
 * Implements Strategy Pattern for gateway abstraction
 */
export class PaymentGatewayFactory implements IPaymentGatewayFactory {
  /**
   * Create a payment gateway instance
   * @param provider - 'paystack' or 'flutterwave'
   * @param config - Gateway configuration with API key
   * @returns IPaymentGateway instance
   */
  static createGateway(provider: 'paystack' | 'flutterwave', config: GatewayConfig): IPaymentGateway {
    switch (provider) {
      case 'paystack':
        return new PaystackGateway(config);
      case 'flutterwave':
        return new FlutterwaveGateway(config);
      default:
        throw new Error(`Unknown payment provider: ${provider}`);
    }
  }

  /**
   * Create a webhook handler instance
   * @param provider - 'paystack' or 'flutterwave'
   * @param secret - Webhook secret for signature verification
   * @returns IWebhookHandler instance
   */
  static createWebhookHandler(provider: 'paystack' | 'flutterwave', secret: string): IWebhookHandler {
    switch (provider) {
      case 'paystack':
        return new PaystackWebhookHandler(secret);
      case 'flutterwave':
        return new FlutterwaveWebhookHandler(secret);
      default:
        throw new Error(`Unknown webhook provider: ${provider}`);
    }
  }
}

/**
 * Export factory as default
 */
export default PaymentGatewayFactory;
