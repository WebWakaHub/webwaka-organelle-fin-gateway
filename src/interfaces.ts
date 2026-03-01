/**
 * Payment Gateway Abstraction Interfaces
 * WebWaka Organelle Layer - Finance Domain
 */

/**
 * Parameters for initializing a transaction
 */
export interface InitializeTransactionParams {
  amount: number;
  email: string;
  currency?: string;
  metadata?: Record<string, any>;
  reference?: string;
  callback_url?: string;
}

/**
 * Response from transaction initialization
 */
export interface InitializeTransactionResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

/**
 * Parameters for verifying a transaction
 */
export interface VerifyTransactionParams {
  reference: string;
}

/**
 * Response from transaction verification
 */
export interface VerifyTransactionResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    reference: string;
    amount: number;
    status: 'success' | 'failed' | 'pending';
    paid_at?: string;
    customer: {
      id: number;
      email: string;
    };
    metadata?: Record<string, any>;
  };
}

/**
 * Parameters for refunding a transaction
 */
export interface RefundParams {
  transactionId: string;
  amount?: number;
}

/**
 * Response from refund request
 */
export interface RefundResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    reference: string;
    amount: number;
    status: 'pending' | 'completed' | 'failed';
  };
}

/**
 * Balance response
 */
export interface BalanceResponse {
  status: boolean;
  data: {
    balance: number;
    currency: string;
  };
}

/**
 * Webhook event structure
 */
export interface WebhookEvent {
  event: string;
  data: {
    id: number;
    reference: string;
    amount: number;
    status: string;
    customer: {
      email: string;
    };
    [key: string]: any;
  };
}

/**
 * Core Payment Gateway Interface
 * All implementations must adhere to this contract
 */
export interface IPaymentGateway {
  /**
   * Initialize a payment transaction
   */
  initializeTransaction(params: InitializeTransactionParams): Promise<InitializeTransactionResponse>;

  /**
   * Verify a transaction by reference
   */
  verifyTransaction(reference: string): Promise<VerifyTransactionResponse>;

  /**
   * Refund a transaction (partial or full)
   */
  refund(params: RefundParams): Promise<RefundResponse>;

  /**
   * Get current account balance
   */
  getBalance(): Promise<BalanceResponse>;
}

/**
 * Webhook Handler Interface
 * All implementations must verify signatures and parse webhooks
 */
export interface IWebhookHandler {
  /**
   * Verify webhook signature
   */
  verifySignature(payload: string, signature: string): boolean;

  /**
   * Parse webhook payload into structured event
   */
  parseWebhook(payload: string): WebhookEvent;

  /**
   * Get the signature header name for this provider
   */
  getSignatureHeaderName(): string;
}

/**
 * Gateway Configuration
 */
export interface GatewayConfig {
  apiKey: string;
  apiUrl?: string;
  timeout?: number;
  retryAttempts?: number;
}

/**
 * Factory for creating gateway instances
 */
export interface IPaymentGatewayFactory {
  createGateway(provider: 'paystack' | 'flutterwave', config: GatewayConfig): IPaymentGateway;
  createWebhookHandler(provider: 'paystack' | 'flutterwave', secret: string): IWebhookHandler;
}
