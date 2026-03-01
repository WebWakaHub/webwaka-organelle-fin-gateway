/**
 * Paystack Payment Gateway Implementation
 * WebWaka Organelle Layer - Finance Domain
 */

import * as crypto from 'crypto';
import {
  IPaymentGateway,
  IWebhookHandler,
  InitializeTransactionParams,
  InitializeTransactionResponse,
  VerifyTransactionResponse,
  RefundParams,
  RefundResponse,
  BalanceResponse,
  WebhookEvent,
  GatewayConfig
} from './interfaces';

/**
 * Paystack Gateway Implementation
 * Handles all Paystack-specific payment operations
 */
export class PaystackGateway implements IPaymentGateway {
  private apiKey: string;
  private apiUrl: string = 'https://api.paystack.co';
  private timeout: number = 30000;

  constructor(config: GatewayConfig) {
    if (!config.apiKey) {
      throw new Error('Paystack API key is required');
    }
    this.apiKey = config.apiKey;
    if (config.apiUrl) this.apiUrl = config.apiUrl;
    if (config.timeout) this.timeout = config.timeout;
  }

  /**
   * Initialize a transaction with Paystack
   */
  async initializeTransaction(params: InitializeTransactionParams): Promise<InitializeTransactionResponse> {
    const payload = {
      amount: params.amount * 100, // Paystack expects amount in kobo
      email: params.email,
      currency: params.currency || 'NGN',
      metadata: params.metadata || {},
      reference: params.reference,
      callback_url: params.callback_url
    };

    try {
      const response = await fetch(`${this.apiUrl}/transaction/initialize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Paystack API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error(`Failed to initialize Paystack transaction: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Verify a transaction with Paystack
   */
  async verifyTransaction(reference: string): Promise<VerifyTransactionResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/transaction/verify/${reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Paystack API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error(`Failed to verify Paystack transaction: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Refund a Paystack transaction
   */
  async refund(params: RefundParams): Promise<RefundResponse> {
    const payload = {
      transaction: params.transactionId,
      amount: params.amount ? params.amount * 100 : undefined
    };

    try {
      const response = await fetch(`${this.apiUrl}/refund`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Paystack API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error(`Failed to refund Paystack transaction: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Get Paystack account balance
   */
  async getBalance(): Promise<BalanceResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/balance`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Paystack API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error(`Failed to get Paystack balance: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * Paystack Webhook Handler
 * Verifies webhook signatures and parses webhook events
 */
export class PaystackWebhookHandler implements IWebhookHandler {
  private secret: string;

  constructor(secret: string) {
    if (!secret) {
      throw new Error('Paystack webhook secret is required');
    }
    this.secret = secret;
  }

  /**
   * Verify Paystack webhook signature (SHA512)
   */
  verifySignature(payload: string, signature: string): boolean {
    try {
      const hash = crypto
        .createHmac('sha512', this.secret)
        .update(payload)
        .digest('hex');

      return hash === signature;
    } catch (error) {
      console.error('Signature verification failed:', error);
      return false;
    }
  }

  /**
   * Parse Paystack webhook payload
   */
  parseWebhook(payload: string): WebhookEvent {
    try {
      const event = JSON.parse(payload);
      return event;
    } catch (error) {
      throw new Error(`Failed to parse Paystack webhook: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Get Paystack signature header name
   */
  getSignatureHeaderName(): string {
    return 'x-paystack-signature';
  }
}
