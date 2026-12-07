export enum SubscriptionPlanInterval {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}
// not sure how to define the feature yet as we have company and candidate users features
// should we have separate plan for each user type or should we have a single plan with features for both user types?
export interface SubscriptionPlanFeatures {
  [key: string]: boolean | number;
  //   aiMatchAnalysis?: boolean;
  //   recruiterAiScreening?: boolean;
  //   mockInterviewsPerMonth?: number; // -1 or null for unlimited
  //   aiCoachMessagesPerDay?: number;
}

export interface SubscriptionPlanProps {
  id?: string;
  code: string;
  name: string;
  description?: string | null;
  amount: number;
  currency?: string;
  interval: SubscriptionPlanInterval;
  providerPlanId?: string | null;
  aiFeatures: SubscriptionPlanFeatures | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class SubscriptionPlan {
  private props: Required<
    Pick<
      SubscriptionPlanProps,
      | 'id'
      | 'code'
      | 'name'
      | 'amount'
      | 'currency'
      | 'interval'
      | 'isActive'
      | 'createdAt'
      | 'updatedAt'
    > &
      Pick<
        SubscriptionPlanProps,
        'description' | 'providerPlanId' | 'aiFeatures'
      >
  >;

  constructor(props: SubscriptionPlanProps) {
    this.props = {
      id: props.id ?? crypto.randomUUID(),
      code: props.code,
      name: props.name,
      description: props.description ?? null,
      amount: props.amount,
      currency: props.currency ?? 'INR',
      interval: props.interval,
      providerPlanId: props.providerPlanId ?? null,
      aiFeatures: props.aiFeatures ?? null,
      isActive: props.isActive ?? true,
      createdAt: props.createdAt ?? new Date(),
      updatedAt: props.updatedAt ?? new Date(),
    };
  }

  //   hasFeatures()

  getMonthlyQuota(limitKey: string): number | null {
    if (
      !this.props.isActive ||
      !this.props.aiFeatures ||
      !this.props.aiFeatures[limitKey]
    ) {
      return 0;
    }
    const val = this.props.aiFeatures[limitKey];
    return val === undefined ? 0 : (val as number);
  }

  get id(): string {
    return this.props.id;
  }
  get code(): string {
    return this.props.code;
  }
  get name(): string {
    return this.props.name;
  }
  get description(): string | null {
    return this.props.description;
  }
  get amount(): number {
    return this.props.amount;
  }
  get currency(): string {
    return this.props.currency;
  }
  get interval(): SubscriptionPlanInterval {
    return this.props.interval;
  }
  get providerPlanId(): string | null {
    return this.props.providerPlanId;
  }
  get aiFeatures(): SubscriptionPlanFeatures | null {
    return this.props.aiFeatures;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  toJSON() {
    return { ...this.props };
  }
}
