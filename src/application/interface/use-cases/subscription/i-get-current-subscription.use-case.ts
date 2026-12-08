import { SubscriptionProps } from '../../../../domain/entities/subscription.entity';

export interface IGetCurrentSubscriptionUseCase {
  execute(userId: string): Promise<{
    hasActiveSubscription: boolean;
    subscription: SubscriptionProps | null;
  }>;
}
