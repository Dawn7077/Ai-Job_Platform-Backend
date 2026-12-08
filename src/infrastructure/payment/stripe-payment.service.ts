import { injectable } from 'inversify';
import Stripe from 'stripe';
import {
  CancelSubscriptionInput,
  CheckoutSessionOutput,
  CreateCheckOutSessionInput,
  CreateRecurringPriceInput,
  IPaymentGatewayService,
  VerifiedWebhookEvent,
} from '../../application/interface/services/i-payment-gateway.service';
import { AppError } from '../../shared/utils/app-errors.util';
import { StatusCode } from '../../shared/constants/status-code.constant';
@injectable()
export class StripePaymentService implements IPaymentGatewayService {
  private stripe: Stripe;
  private webhookSecret: string;

  constructor() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    // const webhookSecret = process.env.STRIPE_WEBHOOK_KEY;
    const webhookSecret =
      'whsec_32a7271cc10c5417f03dfa0c617b2f27cfa2004b758e52f1b765e76cb5e1b275';

    if (!secretKey) {
      throw new AppError(
        'STRIPE_SECRET_KEY is not configured',
        StatusCode.INTERNAL_SERVER_ERROR,
        'MISSING_STRIPE_KEY'
      );
    }
    if (!webhookSecret) {
      throw new AppError(
        'STRIPE_WEBHOOK_KEY is not configured',
        StatusCode.INTERNAL_SERVER_ERROR,
        'MISSING_WEBHOOK_KEY'
      );
    }

    this.stripe = new Stripe(secretKey);
    this.webhookSecret = webhookSecret;
  }

  async createCheckoutSession(
    input: CreateCheckOutSessionInput
  ): Promise<CheckoutSessionOutput> {
    const lineItem: Stripe.Checkout.SessionCreateParams.LineItem =
      input.providerPlanId
        ? {
            price: input.providerPlanId,
            quantity: 1,
          }
        : {
            price_data: {
              currency: input.currency.toLocaleLowerCase(),
              product_data: {
                name: `AI Job Platform - ${input.planCode}`,
              },
              unit_amount: input.amount,
              recurring: {
                interval: input.interval === 'YEARLY' ? 'year' : 'month',
              },
            },
            quantity: 1,
          };

    const session = await this.stripe.checkout.sessions.create(
      {
        mode: 'subscription',
        customer_email: input.userEmail,
        line_items: [lineItem],
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        metadata: {
          subscriptionId: input.subscriptionId,
          userId: input.userId,
          planCode: input.planCode,
        },
        subscription_data: {
          metadata: {
            subscriptionId: input.subscriptionId,
            userId: input.userId,
          },
        },
      },
      {
        idempotencyKey: input.idempotencyKey,
      }
    );

    if (!session.url) {
      throw new AppError(
        'Stripe checkout session did not return a redirect URL',
        StatusCode.INTERNAL_SERVER_ERROR,
        'STRIPE_SESSION_URL_MISSING'
      );
    }

    return {
      sessionId: session.id,
      checkoutUrl: session.url,
      providerSubscriptionId:
        typeof session.subscription === 'string'
          ? session.subscription
          : (session.subscription?.id ?? null),
    };
  }

  async verifyAndParseWebhook(
    rawBody: Buffer | string,
    signature: string
  ): Promise<VerifiedWebhookEvent> {
    try {
      // Verify the signature using the raw request buffer
      const event = await this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.webhookSecret
      );
      return {
        eventId: event.id,
        eventType: event.type,
        data: event.data.object as Record<string, any>,
      };
    } catch {
      throw new AppError(
        'Invalid Stripe webhook signature',
        StatusCode.BAD_REQUEST,
        'INVALID_WEBHOOK_SIGNATURE'
      );
    }
  }

  async createRecurringPrice(
    input: CreateRecurringPriceInput
  ): Promise<string> {
    const product = await this.stripe.products.create({
      name: input.planName,
      description: input.description ?? undefined,
      metadata: { planCode: input.planCode },
    });

    const price = await this.stripe.prices.create({
      product: product.id,
      unit_amount: input.amount,
      currency: input.currency.toLowerCase(),
      recurring: {
        interval: input.interval === 'YEARLY' ? 'year' : 'month',
      },
      lookup_key: input.planCode,
    });
    return price.id;
  }

  async cancelSubscription(input: CancelSubscriptionInput): Promise<void> {
    if (input.cancelAtPeriodEnd !== false) {
      await this.stripe.subscriptions.update(input.providerSubscriptionId, {
        cancel_at_period_end: true,
      });
    } else {
      await this.stripe.subscriptions.cancel(input.providerSubscriptionId);
    }
  }
}
