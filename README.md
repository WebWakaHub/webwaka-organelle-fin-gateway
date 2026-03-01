# webwaka-organelle-fin-gateway

**Layer:** Organelle (Pure Abstraction)
**Domain:** Finance
**Purpose:** Payment gateway abstraction interfaces using Strategy Pattern

## Overview

This is the foundational organelle for the WebWaka billing system. It provides pure API wrappers and abstraction interfaces for payment gateways (Paystack, Flutterwave) without any business logic.

## Architecture

### Core Interfaces

#### IPaymentGateway
```typescript
interface IPaymentGateway {
  initializeTransaction(params: InitializeTransactionParams): Promise<InitializeTransactionResponse>;
  verifyTransaction(reference: string): Promise<VerifyTransactionResponse>;
  refund(transactionId: string, amount?: number): Promise<RefundResponse>;
  getBalance(): Promise<BalanceResponse>;
}
```

#### IWebhookHandler
```typescript
interface IWebhookHandler {
  verifySignature(payload: string, signature: string): boolean;
  parseWebhook(payload: string): WebhookEvent;
}
```

### Implementations

1. **PaystackGateway** - Paystack payment gateway integration
   - Transaction initialization with Paystack API
   - Transaction verification
   - Webhook signature verification (SHA512)
   - Refund handling

2. **FlutterwaveGateway** - Flutterwave payment gateway integration
   - Transaction initialization with Flutterwave API
   - Transaction verification
   - Webhook signature verification (SHA256)
   - Refund handling

### Strategy Factory

```typescript
class PaymentGatewayFactory {
  static createGateway(provider: 'paystack' | 'flutterwave'): IPaymentGateway;
}
```

## Installation

```bash
npm install @webwaka/organelle-fin-gateway
```

## Usage

```typescript
import { PaymentGatewayFactory } from '@webwaka/organelle-fin-gateway';

// Create gateway instance
const gateway = PaymentGatewayFactory.createGateway('paystack');

// Initialize transaction
const response = await gateway.initializeTransaction({
  amount: 50000,
  email: 'user@example.com',
  metadata: { userId: '123' }
});

// Verify transaction
const verification = await gateway.verifyTransaction(response.reference);
```

## Testing

```bash
npm test
```

Coverage target: 90%+

## Governance Compliance

- ✓ Doctrine 1: Build Once, Use Infinitely (pure abstraction)
- ✓ No business logic
- ✓ Identical interface for all implementations
- ✓ Cryptographically secure webhook verification

## Dependencies

- Paystack SDK
- Flutterwave SDK
- TypeScript 5.3+

## Maintainers

- webwakaagent6 (Release Management)

## License

MIT
