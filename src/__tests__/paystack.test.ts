/**
 * Unit tests for Paystack Gateway Implementation
 */

import { PaystackGateway, PaystackWebhookHandler } from '../paystack';
import { GatewayConfig } from '../interfaces';

describe('PaystackGateway', () => {
  let gateway: PaystackGateway;
  const mockConfig: GatewayConfig = {
    apiKey: 'test_key_12345'
  };

  beforeEach(() => {
    gateway = new PaystackGateway(mockConfig);
  });

  describe('constructor', () => {
    it('should throw error if API key is missing', () => {
      expect(() => {
        new PaystackGateway({ apiKey: '' });
      }).toThrow('Paystack API key is required');
    });

    it('should initialize with valid config', () => {
      expect(gateway).toBeDefined();
    });

    it('should use custom API URL if provided', () => {
      const customConfig: GatewayConfig = {
        apiKey: 'test_key',
        apiUrl: 'https://custom.paystack.co'
      };
      const customGateway = new PaystackGateway(customConfig);
      expect(customGateway).toBeDefined();
    });
  });

  describe('initializeTransaction', () => {
    it('should initialize transaction with valid params', async () => {
      // Mock fetch
      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            status: true,
            message: 'Authorization URL created',
            data: {
              authorization_url: 'https://checkout.paystack.com/test',
              access_code: 'test_access_code',
              reference: 'test_ref_123'
            }
          })
        })
      ) as jest.Mock;

      const result = await gateway.initializeTransaction({
        amount: 50000,
        email: 'test@example.com'
      });

      expect(result.status).toBe(true);
      expect(result.data.authorization_url).toBeDefined();
    });

    it('should throw error on API failure', async () => {
      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: false,
          statusText: 'Unauthorized'
        })
      ) as jest.Mock;

      await expect(
        gateway.initializeTransaction({
          amount: 50000,
          email: 'test@example.com'
        })
      ).rejects.toThrow('Failed to initialize Paystack transaction');
    });
  });

  describe('verifyTransaction', () => {
    it('should verify transaction with valid reference', async () => {
      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            status: true,
            message: 'Verification successful',
            data: {
              id: 123,
              reference: 'test_ref_123',
              amount: 50000,
              status: 'success',
              customer: {
                id: 456,
                email: 'test@example.com'
              }
            }
          })
        })
      ) as jest.Mock;

      const result = await gateway.verifyTransaction('test_ref_123');

      expect(result.status).toBe(true);
      expect(result.data.reference).toBe('test_ref_123');
    });
  });

  describe('refund', () => {
    it('should refund transaction', async () => {
      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            status: true,
            message: 'Refund successful',
            data: {
              id: 789,
              reference: 'test_ref_123',
              amount: 50000,
              status: 'completed'
            }
          })
        })
      ) as jest.Mock;

      const result = await gateway.refund({
        transactionId: '123'
      });

      expect(result.status).toBe(true);
    });
  });

  describe('getBalance', () => {
    it('should get account balance', async () => {
      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            status: true,
            data: {
              balance: 1000000,
              currency: 'NGN'
            }
          })
        })
      ) as jest.Mock;

      const result = await gateway.getBalance();

      expect(result.status).toBe(true);
      expect(result.data.balance).toBe(1000000);
    });
  });
});

describe('PaystackWebhookHandler', () => {
  let handler: PaystackWebhookHandler;
  const mockSecret = 'test_webhook_secret';

  beforeEach(() => {
    handler = new PaystackWebhookHandler(mockSecret);
  });

  describe('constructor', () => {
    it('should throw error if secret is missing', () => {
      expect(() => {
        new PaystackWebhookHandler('');
      }).toThrow('Paystack webhook secret is required');
    });
  });

  describe('verifySignature', () => {
    it('should verify valid signature', () => {
      const payload = JSON.stringify({ test: 'data' });
      const crypto = require('crypto');
      const signature = crypto
        .createHmac('sha512', mockSecret)
        .update(payload)
        .digest('hex');

      const result = handler.verifySignature(payload, signature);
      expect(result).toBe(true);
    });

    it('should reject invalid signature', () => {
      const payload = JSON.stringify({ test: 'data' });
      const invalidSignature = 'invalid_signature_123';

      const result = handler.verifySignature(payload, invalidSignature);
      expect(result).toBe(false);
    });
  });

  describe('parseWebhook', () => {
    it('should parse valid webhook payload', () => {
      const payload = JSON.stringify({
        event: 'charge.success',
        data: {
          id: 123,
          reference: 'test_ref',
          amount: 50000,
          status: 'success',
          customer: { email: 'test@example.com' }
        }
      });

      const result = handler.parseWebhook(payload);
      expect(result.event).toBe('charge.success');
      expect(result.data.reference).toBe('test_ref');
    });

    it('should throw error on invalid JSON', () => {
      expect(() => {
        handler.parseWebhook('invalid json');
      }).toThrow('Failed to parse Paystack webhook');
    });
  });

  describe('getSignatureHeaderName', () => {
    it('should return correct header name', () => {
      const headerName = handler.getSignatureHeaderName();
      expect(headerName).toBe('x-paystack-signature');
    });
  });
});
