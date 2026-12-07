import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { ISubscriptionRepository } from '../../../domain/repositories/i-subscription.repository';
import { IPaymentGatewayService } from '../../interface/services/i-payment-gateway.service';
import {
  PaymentStatus,
  PaymentTransaction,
} from '../../../domain/entities/payment-transaction.entity';
import { Subscription } from '../../../domain/entities/subscription.entity';
import {
  HandleWebhookResult,
  IHandleStripeWebhookUseCase,
} from '../../interface/use-cases/subscription/i-handle-stripe-webhook.use-case';

@injectable()
export class HandleStripeWebhookUseCase implements IHandleStripeWebhookUseCase {
  constructor(
    @inject(TYPES.ISubscriptionRepository)
    private subscriptionRepo: ISubscriptionRepository,
    @inject(TYPES.IPaymentGatewayService)
    private paymentService: IPaymentGatewayService
  ) {}

  async execute(
    rawBody: Buffer | string,
    signature: string
  ): Promise<HandleWebhookResult> {
    const event = await this.paymentService.verifyAndParseWebhook(
      rawBody,
      signature
    );
    const eventData = event.data;

    let subscriptionToUpdate: Subscription | null = null;
    let transactionToSave: PaymentTransaction | null = null;
    let matchOrderId: string | null = null;

    switch (event.eventType) {
      case 'checkout.session.completed': {
        const stripeSessionId = eventData.id as string;
        const subscriptionId = eventData.metaData?.subscriptionId as
          string | undefined;
        const userId = eventData.metaData?.userId as string | undefined;
        const stripeSubscriptionId =
          typeof eventData.subscription === 'string'
            ? eventData.subscription
            : null;

        const realPaymentId =
          (typeof eventData.payment_intent === 'string'
            ? eventData.payment_intent
            : undefined) || stripeSessionId;

        const sub = subscriptionId
          ? await this.subscriptionRepo.findSubscription_ById(subscriptionId)
          : null;

        if (sub) {
          const now = new Date();
          const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          sub.activate(now, periodEnd, stripeSubscriptionId ?? undefined);
          subscriptionToUpdate = sub;
        }

        if (userId) {
          matchOrderId = stripeSessionId;
          transactionToSave = new PaymentTransaction({
            subscriptionId: sub?.id ?? null,
            userId,
            providerPaymentId: realPaymentId,
            providerOrderId: stripeSessionId,
            amount:
              typeof eventData.amount_total === 'number'
                ? eventData.amount_total
                : 0,
            currency: (eventData.currency || 'inr').toUpperCase(),
            status: PaymentStatus.SUCCEEDED,
            paidAt: new Date(),
          });
        }
        break;
      }

      case 'invoice.paid': {
        const stripeSubId =
          typeof eventData.subscription === 'string'
            ? eventData.subscription
            : null;
        const realPaymentId =
          (typeof eventData.payment_intent === 'string'
            ? eventData.payment_intent
            : null) || (eventData.id as string);

        const sub = stripeSubId
          ? await this.subscriptionRepo.findSubscription_ByProviderId(
              stripeSubId
            )
          : null;

        if (sub) {
          const start = new Date();
          const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
          sub.activate(start, end, stripeSubId ?? undefined);
          subscriptionToUpdate = sub;

          transactionToSave = new PaymentTransaction({
            subscriptionId: sub.id,
            userId: sub.userId,
            providerPaymentId: realPaymentId,
            providerOrderId:
              typeof eventData.id === 'string' ? eventData.id : null,
            amount:
              typeof eventData.amount_paid === 'number'
                ? eventData.amount_paid
                : 0,
            currency: (eventData.currency || 'inr').toUpperCase(),
            status: PaymentStatus.SUCCEEDED,
            paidAt: new Date(),
          });
        }
        break;
      }

      case 'invoice.payment_failed': {
        const stripeSubId =
          typeof eventData.subscription === 'string'
            ? eventData.subscription
            : null;

        const realPaymentId =
          (typeof eventData.payment_intent === 'string'
            ? eventData.payment_intent
            : null) || (eventData.id as string);

        const sub = stripeSubId
          ? await this.subscriptionRepo.findSubscription_ByProviderId(
              stripeSubId
            )
          : null;

        if (sub) {
          sub.markPastDue();
          subscriptionToUpdate = sub;

          transactionToSave = new PaymentTransaction({
            subscriptionId: sub.id,
            userId: sub.userId,
            providerPaymentId: realPaymentId,
            providerOrderId:
              typeof eventData.id === 'string' ? eventData.id : null,
            amount:
              typeof eventData.amount_due === 'number'
                ? eventData.amount_due
                : 0,
            currency: (eventData.currency || 'inr').toUpperCase(),
            status: PaymentStatus.FAILED,
            failureReason: 'Recurring payment failed',
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const stripeSubId = eventData.id as string;
        const sub =
          await this.subscriptionRepo.findSubscription_ByProviderId(
            stripeSubId
          );
        if (sub) {
          sub.cancel(false);
          subscriptionToUpdate = sub;
        }
        break;
      }
    }

    const result = await this.subscriptionRepo.processWebhookEventAtomic({
      eventId: event.eventId,
      eventType: event.eventType,
      subscription: subscriptionToUpdate,
      transaction: transactionToSave,
      matchOrderId,
    });

    return { received: true, deduplicated: result.alreadyProcessed };
  }
}
