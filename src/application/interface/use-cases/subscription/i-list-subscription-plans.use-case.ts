import { SubscriptionPlanRecord } from '../../../../domain/repositories/i-subscription.repository';

export interface IListSubscriptionPlansUseCase {
  execute(): Promise<SubscriptionPlanRecord[]>;
}
