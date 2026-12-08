import { SubscriptionPlanRecord } from '../../../../domain/repositories/i-subscription.repository';
import { CreateSubscriptionPlanDTO } from '../../../dtos/subscription/create-subscription-plan.dto';

export interface ICreateSubscriptionPlanUseCase {
  execute(dto: CreateSubscriptionPlanDTO): Promise<SubscriptionPlanRecord>;
}
