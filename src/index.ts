/**
 * WebWaka Organelle: Finance Gateway
 * Pure payment gateway abstraction layer
 */

// Export interfaces
export * from './interfaces';

// Export implementations
export { PaystackGateway, PaystackWebhookHandler } from './paystack';
export { FlutterwaveGateway, FlutterwaveWebhookHandler } from './flutterwave';

// Export factory
export { PaymentGatewayFactory } from './factory';

// Default export
export { default } from './factory';
