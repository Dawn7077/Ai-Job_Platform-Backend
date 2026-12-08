import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { ISubscriptionRepository } from '../../../domain/repositories/i-subscription.repository';
import { IPaymentGatewayService } from '../../interface/services/i-payment-gateway.service';
import { AppError } from '../../../shared/utils/app-errors.util';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { SubscriptionStatus } from '../../../domain/entities/subscription.entity';
import { ICancelSubscriptionUseCase } from '../../interface/use-cases/subscription/i-cancel-subscription.use-case';
import { CancelSubscriptionDTO } from '../../dtos/subscription/cancel-subscription.dto';

// export interface CancelSubscriptionDTO {
//   userId: string;
//   cancelImmediately?: boolean;
// }

@injectable()
export class CancelSubscriptionUseCase implements ICancelSubscriptionUseCase {
  constructor(
    @inject(TYPES.ISubscriptionRepository)
    private subscriptionRepo: ISubscriptionRepository,
    @inject(TYPES.IPaymentGatewayService)
    private paymentStripeServ: IPaymentGatewayService
  ) {}

  async execute(dto: CancelSubscriptionDTO) {
    const activeSub =
      await this.subscriptionRepo.findActiveSubscription_ByUserId(dto.userId);
    if (!activeSub) {
      throw new AppError(
        'No active subscription found',
        StatusCode.NOT_FOUND,
        'NO_ACTIVE_SUBSCRIPTION'
      );
    }
    const cancelAtPeriodEnd = !dto.cancelImmediately;
    const subData = activeSub.toJSON();
    if (subData && subData.providerSubscriptionId) {
      await this.paymentStripeServ.cancelSubscription({
        providerSubscriptionId: subData.providerSubscriptionId,
        cancelAtPeriodEnd,
      });
    }

    const nextStatus = cancelAtPeriodEnd
      ? SubscriptionStatus.ACTIVE
      : SubscriptionStatus.CANCELLED;

    const updated = await this.subscriptionRepo.updateSubscriptionById(
      subData.id,
      {
        cancelledAtPeriodEnd: cancelAtPeriodEnd,
        status: nextStatus,
      }
    );

    return updated.toJSON();
  }
}
