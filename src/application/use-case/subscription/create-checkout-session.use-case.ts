import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { ISubscriptionRepository } from '../../../domain/repositories/i-subscription.repository';
import { IPaymentGatewayService } from '../../interface/services/i-payment-gateway.service';
import { AppError } from '../../../shared/utils/app-errors.util';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { Subscription } from '../../../domain/entities/subscription.entity';
import {
  PaymentStatus,
  PaymentTransaction,
} from '../../../domain/entities/payment-transaction.entity';
import { ICreateCheckoutSessionUseCase } from '../../interface/use-cases/subscription/i-create-checkout-session.use-case';
import { CreateCheckoutSessionDTO } from '../../dtos/subscription/create-checkout-session.dto';

// export interface CreateCheckoutSessionDTO {
//   userId: string;
//   userEmail?: string;
//   planCode: string;
//   idempotencyKey?: string;
// }

@injectable()
export class CreateCheckoutSessionUseCase implements ICreateCheckoutSessionUseCase {
  constructor(
    @inject(TYPES.ISubscriptionRepository)
    private subscriptionRepo: ISubscriptionRepository,
    @inject(TYPES.IPaymentGatewayService)
    private paymentService: IPaymentGatewayService
  ) {}

  async execute(dto: CreateCheckoutSessionDTO) {
    const plan = await this.subscriptionRepo.findByActivePlanCode(dto.planCode);
    if (!plan) {
      throw new AppError(
        'Subscription plan not found or inactive',
        StatusCode.NOT_FOUND,
        'PLAN_NOT_FOUND'
      );
    }

    const idempotencyKey =
      dto.idempotencyKey?.trim() ||
      `${dto.userId}:${dto.planCode}:${Math.floor(Date.now() / 60000)}`;

    const existingSub =
      await this.subscriptionRepo.findSubscriptionByIdempotencyKey(
        idempotencyKey
      );
    if (existingSub) {
      return {
        subscriptionId: existingSub.id,
        status: existingSub.status,
        reusedIdempotentRequest: true,
      };
    }

    const subscription = new Subscription({
      userId: dto.userId,
      planId: plan.id,
      provider: 'STRIPE',
      idempotencyKey,
    });

    const InitialTransaction = new PaymentTransaction({
      subscriptionId: subscription.id,
      userId: dto.userId,
      providerPaymentId: `pending_txn_${subscription.id}`,
      amount: plan.amount,
      currency: plan.currency,
      status: PaymentStatus.INITIATED,
    });

    await this.subscriptionRepo.createPendingCheckout(
      subscription,
      InitialTransaction
    );

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const session = await this.paymentService.createCheckoutSession({
      userId: dto.userId,
      userEmail: dto.userEmail,
      subscriptionId: subscription.id,
      planCode: plan.code,
      providerPlanId: plan.providerPlanId,
      amount: plan.amount,
      currency: plan.currency,
      interval: plan.interval,
      idempotencyKey,
      successUrl: `${clientUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${clientUrl}/subscription/cancel`,
    });

    await this.subscriptionRepo.updateSessionOrderReference(
      InitialTransaction.id,
      session.sessionId,
      session.providerSubscriptionId
    );

    return {
      subscriptionId: subscription.id,
      sessionId: session.sessionId,
      checkoutUrl: session.checkoutUrl,
      amount: plan.amount,
      currency: plan.currency,
    };
  }
}
