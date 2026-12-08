import { SubscriptionStatus } from '../../../../domain/entities/subscription.entity';
import { CancelSubscriptionDTO } from '../../../dtos/subscription/cancel-subscription.dto';

export interface ICancelSubscriptionUseCase {
  execute(dto: CancelSubscriptionDTO): Promise<{
    userId: string;
    id: string;
    planId: string;
    provider: string;
    status: SubscriptionStatus;
    cancelledAtPeriodEnd: boolean;
    createdAt: Date;
    updatedAt: Date;
    idempotencyKey?: string | null | undefined;
    providerSubscriptionId?: string | null | undefined;
    currentPeriodStart?: (Date | null) | undefined;
    currentPeriodEnd?: (Date | null) | undefined;
  }>;
}
