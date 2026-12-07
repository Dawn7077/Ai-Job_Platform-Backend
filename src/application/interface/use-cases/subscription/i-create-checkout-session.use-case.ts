import { SubscriptionStatus } from '../../../../domain/entities/subscription.entity';
import { CreateCheckoutSessionDTO } from '../../../use-case/subscription/create-checkout-session.use-case';

export interface ICreateCheckoutSessionUseCase {
  execute(dto: CreateCheckoutSessionDTO): Promise<
    | {
        subscriptionId: string;
        status: SubscriptionStatus;
        reusedIdempotentRequest: boolean;
        sessionId?: undefined;
        checkoutUrl?: undefined;
        amount?: undefined;
        currency?: undefined;
      }
    | {
        subscriptionId: string;
        sessionId: string;
        checkoutUrl: string;
        amount: number;
        currency: string;
        status?: undefined;
        reusedIdempotentRequest?: undefined;
      }
  >;
}
