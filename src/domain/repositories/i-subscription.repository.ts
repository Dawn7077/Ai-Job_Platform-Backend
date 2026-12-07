import { PaymentTransaction } from '../entities/payment-transaction.entity';
import { Subscription } from '../entities/subscription.entity';

export interface SubscriptionPlanRecord {
  id: string;
  code: string;
  name: string;
  amount: number;
  currency: string;
  interval: 'MONTHLY' | 'YEARLY';
  providerPlanId: string | null;
  isActive: boolean;
}

export interface ISubscriptionRepository {
  findByActivePlanCode(
    planCode: string
  ): Promise<SubscriptionPlanRecord | null>;

  findSubscriptionByIdempotencyKey(key: string): Promise<Subscription | null>;
  findActiveSubscription_ByUserId(userId: string): Promise<Subscription | null>;
  findSubscription_ByProviderId(
    providerSubscriptionId: string
  ): Promise<Subscription | null>;
  findSubscription_ById(id: string): Promise<Subscription | null>;
  createPendingCheckout(
    subscription: Subscription,
    intialTransaction: PaymentTransaction
  ): Promise<void>;

  updateSessionOrderReference(
    transactionId: string,
    sessionId: string,
    providerSubscriptionId?: string | null
  ): Promise<void>;

  processWebhookEventAtomic(params: {
    eventId: string;
    eventType: string;
    subscription?: Subscription | null;
    transaction?: PaymentTransaction | null;
    matchOrderId?: string | null;
  }): Promise<{
    alreadyProcessed: boolean;
  }>;
}
