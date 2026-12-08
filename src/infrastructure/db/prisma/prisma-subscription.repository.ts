import { inject, injectable } from 'inversify';
import {
  CreatePlanRepoInput,
  ISubscriptionRepository,
  SubscriptionPlanRecord,
  UpdateSubscriptionData,
} from '../../../domain/repositories/i-subscription.repository';
import { TYPES } from '../../../di/types';
import {
  PrismaClient,
  SubscriptionStatus as PrismaSubStatus,
  PaymentStatus as PrismaPaymentStatus,
  Subscription as PrismaSubscription,
} from '@prisma/client';
import {
  Subscription,
  SubscriptionStatus,
} from '../../../domain/entities/subscription.entity';
import { PaymentTransaction } from '../../../domain/entities/payment-transaction.entity';
import { SubscriptionPlanInterval } from '../../../domain/entities/subscription-plan.entity';

@injectable()
export class PrismaSubscriptionRepo implements ISubscriptionRepository {
  constructor(@inject(TYPES.PrismaClient) private prisma: PrismaClient) {}

  private toDomainSubscription(raw: PrismaSubscription): Subscription {
    return new Subscription({
      id: raw.id,
      userId: raw.userId,
      planId: raw.planId,
      provider: raw.provider,
      providerSubscriptionId: raw.providerSubscriptionId,
      status: raw.status as SubscriptionStatus,
      currentPeriodStart: raw.currentPeriodStart,
      currentPeriodEnd: raw.currentPeriodEnd,
      cancelledAtPeriodEnd: raw.cancelledAtPeriodEnd,
      idempotencyKey: raw.idempotencyKey,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }

  async findByActivePlanCode(
    planCode: string
  ): Promise<SubscriptionPlanRecord | null> {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { code: planCode },
    });
    if (!plan || !plan.isActive) return null;

    return {
      id: plan.id,
      code: plan.code,
      name: plan.name,
      amount: plan.amount,
      currency: plan.currency,
      interval: plan.interval,
      providerPlanId: plan.providerPlanId,
      isActive: plan.isActive,
    };
  }

  async findSubscriptionByIdempotencyKey(
    key: string
  ): Promise<Subscription | null> {
    const raw = await this.prisma.subscription.findUnique({
      where: { idempotencyKey: key },
    });
    return raw ? this.toDomainSubscription(raw) : null;
  }

  async findActiveSubscription_ByUserId(
    userId: string
  ): Promise<Subscription | null> {
    const raw = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: [PrismaSubStatus.ACTIVE, PrismaSubStatus.TRIALING] },
      },
      orderBy: { createdAt: 'desc' },
    });
    return raw ? this.toDomainSubscription(raw) : null;
  }

  async findSubscription_ByProviderId(
    providerSubscriptionId: string
  ): Promise<Subscription | null> {
    const raw = await this.prisma.subscription.findUnique({
      where: { providerSubscriptionId },
    });
    return raw ? this.toDomainSubscription(raw) : null;
  }

  async findSubscription_ById(id: string): Promise<Subscription | null> {
    const raw = await this.prisma.subscription.findUnique({
      where: { id },
    });
    return raw ? this.toDomainSubscription(raw) : null;
  }

  async createPendingCheckout(
    subscription: Subscription,
    intialTransaction: PaymentTransaction
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.subscription.create({
        data: {
          id: subscription.id,
          userId: subscription.userId,
          planId: subscription.planId,
          provider: subscription.provider,
          providerSubscriptionId: subscription.providerSubscriptionId,
          status: subscription.status as PrismaSubStatus,
          currentPeriodStart: subscription.currentPeriodStart,
          currentPeriodEnd: subscription.currentPeriodEnd,
          cancelledAtPeriodEnd: subscription.cancelledAtPeriodEnd,
          idempotencyKey: subscription.idempotencyKey,
        },
      });

      await tx.paymentTransaction.create({
        data: {
          id: intialTransaction.id,
          subscriptionId: intialTransaction.subscriptionId,
          userId: intialTransaction.userId,
          providerPaymentId: intialTransaction.providerPaymentId,
          providerOrderId: intialTransaction.providerOrderId,
          amount: intialTransaction.amount,
          currency: intialTransaction.currency,
          status: intialTransaction.status as PrismaPaymentStatus,
        },
      });
    });
  }

  async updateSessionOrderReference(
    transactionId: string,
    sessionId: string,
    providerSubscriptionId?: string | null
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const txn = await tx.paymentTransaction.update({
        where: { id: transactionId },
        data: { providerOrderId: sessionId },
      });

      if (providerSubscriptionId && txn.subscriptionId) {
        await tx.subscription.update({
          where: { id: txn.subscriptionId },
          data: { providerSubscriptionId },
        });
      }
    });
  }

  async processWebhookEventAtomic(params: {
    eventId: string;
    eventType: string;
    subscription?: Subscription | null;
    transaction?: PaymentTransaction | null;
    matchOrderId?: string | null;
  }): Promise<{
    alreadyProcessed: boolean;
  }> {
    return this.prisma.$transaction(async (tx) => {
      const existingEvent = await tx.processedWebhookEvent.findUnique({
        where: { eventId: params.eventId },
      });
      if (existingEvent) return { alreadyProcessed: true };

      const res = await tx.processedWebhookEvent.create({
        data: {
          eventId: params.eventId,
          eventType: params.eventType,
        },
      });

      if (params.subscription) {
        await tx.subscription.update({
          where: { id: params.subscription.id },
          data: {
            providerSubscriptionId: params.subscription.providerSubscriptionId,
            status: params.subscription.status as PrismaSubStatus,
            currentPeriodStart: params.subscription.currentPeriodStart,
            currentPeriodEnd: params.subscription.currentPeriodEnd,
            cancelledAtPeriodEnd: params.subscription.cancelledAtPeriodEnd,
          },
        });
      }

      if (params.transaction) {
        const targetTxn = params.matchOrderId
          ? await tx.paymentTransaction.findFirst({
              where: { providerOrderId: params.matchOrderId },
              orderBy: { createdAt: 'desc' },
            })
          : null;

        if (targetTxn) {
          await tx.paymentTransaction.update({
            where: { id: targetTxn.id },
            data: {
              subscriptionId: params.transaction.subscriptionId,
              providerPaymentId: params.transaction.providerPaymentId,
              status: params.transaction.status as PrismaPaymentStatus,
              failureReason: params.transaction.failureReason,
              paidAt: params.transaction.paidAt,
            },
          });
        } else {
          await tx.paymentTransaction.create({
            data: {
              id: params.transaction.id,
              subscriptionId: params.transaction.subscriptionId,
              userId: params.transaction.userId,
              providerPaymentId: params.transaction.providerPaymentId,
              providerOrderId: params.transaction.providerOrderId,
              amount: params.transaction.amount,
              currency: params.transaction.currency,
              status: params.transaction.status as PrismaPaymentStatus,
              failureReason: params.transaction.failureReason,
              paidAt: params.transaction.paidAt,
            },
          });
        }
      }

      console.log('processWebhookEventAtomic update done...', res);

      return { alreadyProcessed: false };
    });
  }

  async createSubsPlan(
    input: CreatePlanRepoInput
  ): Promise<SubscriptionPlanRecord> {
    const created = await this.prisma.subscriptionPlan.create({
      data: {
        code: input.code,
        name: input.name,
        description: input.description ?? null,
        amount: input.amount,
        currency: input.currency.toUpperCase(),
        interval: input.interval as SubscriptionPlanInterval,
        providerPlanId: input.providerPlanId ?? null,
        aiFeaturesJson: input.aiFeatureJson ?? {},
        isActive: input.isActive ?? true,
      },
    });

    return {
      id: created.id,
      code: created.code,
      name: created.name,
      description: created.description ?? undefined,
      amount: created.amount,
      currency: created.currency,
      interval: created.interval,
      providerPlanId: created.providerPlanId,
      aiFeaturesJson: created.aiFeaturesJson,
      isActive: created.isActive,
    };
  }

  async findPlanByCode(code: string): Promise<SubscriptionPlanRecord | null> {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { code },
    });
    if (!plan) return null;

    return {
      id: plan.id,
      code: plan.code,
      name: plan.name,
      description: plan.description ?? undefined,
      amount: plan.amount,
      currency: plan.currency,
      interval: plan.interval,
      providerPlanId: plan.providerPlanId,
      aiFeaturesJson: plan.aiFeaturesJson,
      isActive: plan.isActive,
    };
  }

  async updateSubscriptionById(
    id: string,
    data: UpdateSubscriptionData
  ): Promise<Subscription> {
    const updatedSub = await this.prisma.subscription.update({
      where: { id },
      data: {
        ...(data.providerSubscriptionId !== undefined && {
          providerSubscriptionId: data.providerSubscriptionId,
        }),
        ...(data.status !== undefined && {
          status: data.status as PrismaSubStatus,
        }),
        ...(data.currentPeriodStart !== undefined && {
          currentPeriodStart: data.currentPeriodStart,
        }),
        ...(data.currentPeriodEnd !== undefined && {
          currentPeriodEnd: data.currentPeriodEnd,
        }),
        ...(data.cancelledAtPeriodEnd !== undefined && {
          cancelledAtPeriodEnd: data.cancelledAtPeriodEnd,
        }),
      },
    });

    return this.toDomainSubscription(updatedSub);
  }

  async findAllActivePlans(): Promise<SubscriptionPlanRecord[]> {
    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { amount: 'asc' },
    });

    return plans.map((plan) => ({
      id: plan.id,
      code: plan.code,
      name: plan.name,
      description: plan.description ?? undefined,
      amount: plan.amount,
      currency: plan.currency,
      interval: plan.interval,
      providerPlanId: plan.providerPlanId,
      aiFeaturesJson: plan.aiFeaturesJson,
      isActive: plan.isActive,
    }));
  }
}
