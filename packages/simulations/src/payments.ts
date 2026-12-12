interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'succeeded' | 'canceled';
  clientSecret: string;
  paymentMethod?: string;
  metadata: Record<string, string>;
  createdAt: Date;
  confirmedAt?: Date;
  succeededAt?: Date;
}

interface Refund {
  id: string;
  paymentIntentId: string;
  amount: number;
  status: 'pending' | 'succeeded' | 'failed';
  createdAt: Date;
}

const paymentIntents: Map<string, PaymentIntent> = new Map();
const refunds: Map<string, Refund> = new Map();
let intentCounter = 0;
let refundCounter = 0;

function generateIntentId(): string {
  return `pi_sim_${Date.now()}_${++intentCounter}`;
}

function generateRefundId(): string {
  return `re_sim_${Date.now()}_${++refundCounter}`;
}

function generateClientSecret(intentId: string): string {
  return `${intentId}_secret_${Math.random().toString(36).slice(2, 20)}`;
}

export const paymentsSimulation = {
  // Create a payment intent (like Stripe's PaymentIntent.create)
  async createPaymentIntent(params: {
    amount: number; // in cents
    currency: string;
    paymentMethod?: string;
    metadata?: Record<string, string>;
    confirm?: boolean;
  }): Promise<PaymentIntent> {
    const intent: PaymentIntent = {
      id: generateIntentId(),
      amount: params.amount,
      currency: params.currency,
      status: params.confirm ? 'requires_confirmation' : 'requires_payment_method',
      clientSecret: generateClientSecret(generateIntentId()),
      paymentMethod: params.paymentMethod,
      metadata: params.metadata || {},
      createdAt: new Date(),
    };

    paymentIntents.set(intent.id, intent);
    console.log(`💳 [SIM] PaymentIntent created: ${intent.id} for ${intent.amount} ${intent.currency}`);
    return intent;
  },

  // Retrieve a payment intent
  async retrievePaymentIntent(id: string): Promise<PaymentIntent | null> {
    return paymentIntents.get(id) || null;
  },

  // Confirm a payment intent (simulate payment processing)
  async confirmPaymentIntent(id: string, paymentMethod: string): Promise<PaymentIntent> {
    const intent = paymentIntents.get(id);
    if (!intent) throw new Error(`PaymentIntent ${id} not found`);

    intent.paymentMethod = paymentMethod;
    intent.status = 'processing';
    
    // Simulate async processing
    setTimeout(() => {
      intent.status = 'succeeded';
      intent.succeededAt = new Date();
      console.log(`💳 [SIM] PaymentIntent ${id} succeeded`);
    }, 1500);

    intent.confirmedAt = new Date();
    console.log(`💳 [SIM] PaymentIntent ${id} confirmed, processing...`);
    return intent;
  },

  // Cancel a payment intent
  async cancelPaymentIntent(id: string): Promise<PaymentIntent> {
    const intent = paymentIntents.get(id);
    if (!intent) throw new Error(`PaymentIntent ${id} not found`);
    
    intent.status = 'canceled';
    console.log(`💳 [SIM] PaymentIntent ${id} canceled`);
    return intent;
  },

  // Create a refund
  async createRefund(params: {
    paymentIntentId: string;
    amount?: number; // partial refund if specified
  }): Promise<Refund> {
    const intent = paymentIntents.get(params.paymentIntentId);
    if (!intent) throw new Error(`PaymentIntent ${params.paymentIntentId} not found`);
    if (intent.status !== 'succeeded') throw new Error('Can only refund succeeded payments');

    const refund: Refund = {
      id: generateRefundId(),
      paymentIntentId: params.paymentIntentId,
      amount: params.amount || intent.amount,
      status: 'pending',
      createdAt: new Date(),
    };

    refunds.set(refund.id, refund);

    // Simulate refund processing
    setTimeout(() => {
      refund.status = 'succeeded';
      console.log(`💳 [SIM] Refund ${refund.id} succeeded`);
    }, 1000);

    console.log(`💳 [SIM] Refund created: ${refund.id} for ${refund.amount} cents`);
    return refund;
  },

  // Retrieve a refund
  async retrieveRefund(id: string): Promise<Refund | null> {
    return refunds.get(id) || null;
  },

  // List payment intents
  listPaymentIntents(limit = 10): PaymentIntent[] {
    return Array.from(paymentIntents.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  },

  // Webhook simulation - call this to simulate Stripe webhook events
  async simulateWebhook(eventType: string, data: Record<string, unknown>): Promise<{ received: boolean }> {
    console.log(`💳 [SIM] Webhook received: ${eventType}`, data);
    // In real app, this would trigger your webhook handler
    return { received: true };
  },

  // Test helpers
  getAllIntents(): PaymentIntent[] {
    return Array.from(paymentIntents.values());
  },

  getAllRefunds(): Refund[] {
    return Array.from(refunds.values());
  },

  clear(): void {
    paymentIntents.clear();
    refunds.clear();
    intentCounter = 0;
    refundCounter = 0;
  },
};

export type { PaymentIntent, Refund };