import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import {
  ISubscriptionRepository,
  SubscriptionPlanRecord,
} from '../../../domain/repositories/i-subscription.repository';
import { IListSubscriptionPlansUseCase } from '../../interface/use-cases/subscription/i-list-subscription-plans.use-case';

@injectable()
export class ListSubscriptionPlansUseCase implements IListSubscriptionPlansUseCase {
  constructor(
    @inject(TYPES.ISubscriptionRepository)
    private subscriptionRepo: ISubscriptionRepository
  ) {}

  async execute(): Promise<SubscriptionPlanRecord[]> {
    return this.subscriptionRepo.findAllActivePlans();
  }
}
