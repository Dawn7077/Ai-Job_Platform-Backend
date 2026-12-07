export interface CreateCheckOutSessionInput {
  userId: string;
  userEmail?: string;
  subscriptionId: string;
  planCode: string;
  providerPlanId?: string | null;
  amount: number;
  currency: string;
  interval: 'MONTHLY' | 'YEARLY';
  idempotencyKey: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSessionOutput {
  sessionId: string;
  checkoutUrl: string;
  providerSubscriptionId?: string | null;
}

export interface VerifiedWebhookEvent {
  eventId: string;
  eventType: string;
  data: Record<string, any>;
}

export interface IPaymentGatewayService {
  createCheckoutSession(
    input: CreateCheckOutSessionInput
  ): Promise<CheckoutSessionOutput>;

  verifyAndParseWebhook(
    rawBoy: Buffer | string,
    signature: string
  ): Promise<VerifiedWebhookEvent>;
}
