import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { ISubscriptionRepository } from '../../../domain/repositories/i-subscription.repository';
import { IPaymentGatewayService } from '../../interface/services/i-payment-gateway.service';
import { AppError } from '../../../shared/utils/app-errors.util';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { CreateSubscriptionPlanDTO } from '../../dtos/subscription/create-subscription-plan.dto';

// export interface CreateSubscriptionPlanDTO {
//   code: string;
//   name: string;
//   description?: string;
//   amount: number;
//   currency: string;
//   interval: 'MONTHLY' | 'YEARLY';
//   aiFeatureJson?: Record<string, any>;
//   syncWithStripe?: boolean;
// }

@injectable()
export class CreateSubscriptionPlanUseCase {
  constructor(
    @inject(TYPES.ISubscriptionRepository)
    private subscriptionRepo: ISubscriptionRepository,
    @inject(TYPES.IPaymentGatewayService)
    private paymentStripeService: IPaymentGatewayService
  ) {}

  async execute(dto: CreateSubscriptionPlanDTO) {
    const existing = await this.subscriptionRepo.findPlanByCode(dto.code);
    if (existing) {
      throw new AppError(
        'Plan code already exists',
        StatusCode.BAD_REQUEST,
        'PLAN_CODE_EXISTS'
      );
    }

    let providerPlanId: string | null = null;
    if (dto.syncWithStripe !== false) {
      providerPlanId = await this.paymentStripeService.createRecurringPrice({
        planCode: dto.code,
        planName: dto.name,
        description: dto.description,
        amount: dto.amount,
        currency: dto.currency,
        interval: dto.interval,
      });
    }

    const newPlan = await this.subscriptionRepo.createSubsPlan({
      code: dto.code,
      name: dto.name,
      description: dto.description ?? undefined,
      amount: dto.amount,
      currency: (dto.currency ?? 'INR').toUpperCase(),
      interval: dto.interval,
      providerPlanId,
      aiFeatureJson: dto.aiFeatureJson ?? {},
      isActive: true,
    });
    console.log('newPlan created:', newPlan.id);

    return newPlan;
  }
}
