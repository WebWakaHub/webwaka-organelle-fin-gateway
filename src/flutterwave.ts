/**
 * Flutterwave Payment Gateway Implementation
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
 * Flutterwave Gateway Implementation
 * Handles all Flutterwave-specific payment operations
 */
export class FlutterwaveGateway implements IPaymentGateway {
  private apiKey: string;
  private apiUrl: string = 'https://api.flutterwave.com/v3';
  private timeout: number = 30000;

  constructor(config: GatewayConfig) {
    if (!config.apiKey) {
      throw new Error('Flutterwave API key is required');
    }
    this.apiKey = config.apiKey;
    if (config.apiUrl) this.apiUrl = config.apiUrl;
    if (config.timeout) this.timeout = config.timeout;
  }

  /**
   * Initialize a transaction with Flutterwave
   */
  async initializeTransaction(params: InitializeTransactionParams): Promise<InitializeTransactionResponse> {
    const payload = {
      tx_ref: params.reference || `FW-${Date.now()}`,
      amount: params.amount,
      currency: params.currency || 'NGN',
      redirect_url: params.callback_url,
      customer: {
        email: params.email
      },
      meta: params.metadata || {}
    };

    try {
      const response = await fetch(`${this.apiUrl}/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Flutterwave API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform to match standard interface
      return {
        status: data.status === 'success',
        message: data.message,
        data: {
          authorization_url: data.data?.link || '',
          access_code: data.data?.id || '',
          reference: data.data?.tx_ref || params.reference || ''
        }
      };
    } catch (error) {
      throw new Error(`Failed to initialize Flutterwave transaction: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Verify a transaction with Flutterwave
   */
  async verifyTransaction(reference: string): Promise<VerifyTransactionResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/transactions/verify_by_reference?tx_ref=${reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Flutterwave API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform to match standard interface
      const transaction = data.data?.[0];
      return {
        status: data.status === 'success',
        message: data.message,
        data: {
          id: transaction?.id || 0,
          reference: transaction?.tx_ref || reference,
          amount: transaction?.amount || 0,
          status: transaction?.status === 'successful' ? 'success' : 'failed',
          paid_at: transaction?.created_at,
          customer: {
            id: transaction?.customer?.id || 0,
            email: transaction?.customer?.email || ''
          },
          metadata: transaction?.meta || {}
        }
      };
    } catch (error) {
      throw new Error(`Failed to verify Flutterwave transaction: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Refund a Flutterwave transaction
   */
  async refund(params: RefundParams): Promise<RefundResponse> {
    const payload = {
      amount: params.amount
    };

    try {
      const response = await fetch(`${this.apiUrl}/transactions/${params.transactionId}/refund`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Flutterwave API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform to match standard interface
      return {
        status: data.status === 'success',
        message: data.message,
        data: {
          id: data.data?.id || 0,
          reference: data.data?.tx_ref || '',
          amount: data.data?.amount || 0,
          status: data.data?.status || 'pending'
        }
      };
    } catch (error) {
      throw new Error(`Failed to refund Flutterwave transaction: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Get Flutterwave account balance
   */
  async getBalance(): Promise<BalanceResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/balances`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Flutterwave API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform to match standard interface
      const balance = data.data?.[0];
      return {
        status: data.status === 'success',
        data: {
          balance: balance?.available_balance || 0,
          currency: balance?.currency || 'NGN'
        }
      };
    } catch (error) {
      throw new Error(`Failed to get Flutterwave balance: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * Flutterwave Webhook Handler
 * Verifies webhook signatures and parses webhook events
 */
export class FlutterwaveWebhookHandler implements IWebhookHandler {
  private secret: string;

  constructor(secret: string) {
    if (!secret) {
      throw new Error('Flutterwave webhook secret is required');
    }
    this.secret = secret;
  }

  /**
   * Verify Flutterwave webhook signature (SHA256)
   */
  verifySignature(payload: string, signature: string): boolean {
    try {
      const hash = crypto
        .createHmac('sha256', this.secret)
        .update(payload)
        .digest('hex');

      return hash === signature;
    } catch (error) {
      console.error('Signature verification failed:', error);
      return false;
    }
  }

  /**
   * Parse Flutterwave webhook payload
   */
  parseWebhook(payload: string): WebhookEvent {
    try {
      const event = JSON.parse(payload);
      return event;
    } catch (error) {
      throw new Error(`Failed to parse Flutterwave webhook: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Get Flutterwave signature header name
   */
  getSignatureHeaderName(): string {
    return 'verif-hash';
  }
}
