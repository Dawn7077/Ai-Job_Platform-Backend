import { inject, injectable } from 'inversify';
import { ISubscriptionRepository } from '../../../domain/repositories/i-subscription.repository';
import { TYPES } from '../../../di/types';
import { IGetCurrentSubscriptionUseCase } from '../../interface/use-cases/subscription/i-get-current-subscription.use-case';
import { IUserRepository } from '../../../domain/repositories/i-user.repository';
import { AppError } from '../../../shared/utils/app-errors.util';
import { SubscriptionMessages } from '../../../shared/constants/subscription-messages';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { ErrorCode } from '../../../shared/constants/general-constants';

@injectable()
export class GetCurrentSubscriptionUseCase implements IGetCurrentSubscriptionUseCase {
  constructor(
    @inject(TYPES.ISubscriptionRepository)
    private subscriptionRepo: ISubscriptionRepository,
    @inject(TYPES.IUserRepository)
    private userRepo: IUserRepository
  ) {}

  async execute(userId: string) {
    const user = await this.userRepo.findById(userId);

    if (!user) {
      throw new AppError(
        SubscriptionMessages.USER_NOT_FOUND,
        StatusCode.FORBIDDEN,
        ErrorCode.USER_NOT_FOUND
      );
    }

    const sub =
      await this.subscriptionRepo.findActiveSubscription_ByUserId(userId);
    const isEntitled = Boolean(sub && sub.isEntitled());

    return {
      hasActiveSubscription: isEntitled,
      subscription: sub ? sub.toJSON() : null,
    };
  }
}
