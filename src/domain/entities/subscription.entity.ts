export enum SubscriptionStatus {
  PENDING = 'PENDING',
  TRIALING = 'TRIALING',
  ACTIVE = 'ACTIVE',
  PAST_DUE = 'PAST_DUE',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
}
export interface SubscriptionProps {
  id?: string;
  userId: string;
  planId: string;
  provider?: string;
  providerSubscriptionId?: string | null;
  status?: SubscriptionStatus;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
  cancelledAtPeriodEnd?: boolean;
  idempotencyKey?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Subscription {
  private props: Required<
    Pick<
      SubscriptionProps,
      | 'id'
      | 'userId'
      | 'planId'
      | 'provider'
      | 'status'
      | 'cancelledAtPeriodEnd'
      | 'createdAt'
      | 'updatedAt'
    >
  > &
    Pick<
      SubscriptionProps,
      | 'providerSubscriptionId'
      | 'currentPeriodStart'
      | 'currentPeriodEnd'
      | 'idempotencyKey'
    >;

  constructor(props: SubscriptionProps) {
    this.props = {
      id: props.id ?? crypto.randomUUID(),
      userId: props.userId,
      planId: props.planId,
      provider: props.provider ?? 'STRIPE',
      providerSubscriptionId: props.providerSubscriptionId ?? null,
      status: props.status ?? SubscriptionStatus.PENDING,
      currentPeriodStart: props.currentPeriodStart ?? null,
      currentPeriodEnd: props.currentPeriodEnd ?? null,
      cancelledAtPeriodEnd: props.cancelledAtPeriodEnd ?? false,
      idempotencyKey: props.idempotencyKey ?? null,
      createdAt: props.createdAt ?? new Date(),
      updatedAt: props.updatedAt ?? new Date(),
    };
  }

  activate(
    periodStart: Date,
    periodEnd: Date,
    providerSubscriptionId?: string
  ): void {
    this.props.status = SubscriptionStatus.ACTIVE;
    this.props.currentPeriodStart = periodStart;
    this.props.currentPeriodEnd = periodEnd;
    if (providerSubscriptionId) {
      this.props.providerSubscriptionId = providerSubscriptionId;
    }
    this.props.updatedAt = new Date();
  }
  //mark the subscription as past due
  markPastDue(): void {
    this.props.status = SubscriptionStatus.PAST_DUE;
    this.props.updatedAt = new Date();
  }
  //cancel the subscription
  cancel(atPeriodEnd = false): void {
    this.props.cancelledAtPeriodEnd = atPeriodEnd;
    this.props.status = atPeriodEnd
      ? SubscriptionStatus.ACTIVE
      : SubscriptionStatus.CANCELLED;
    this.props.updatedAt = new Date();
  }
  //check if the subscription is entitled to access the service
  isEntitled(): boolean {
    if (
      this.props.status === SubscriptionStatus.TRIALING ||
      this.props.status === SubscriptionStatus.ACTIVE
    ) {
      if (!this.props.currentPeriodEnd) return true;
      return this.props.currentPeriodEnd.getTime() > Date.now();
    }
    return false;
  }

  get id(): string {
    return this.props.id;
  }

  get userId(): string {
    return this.props.userId;
  }

  get planId(): string {
    return this.props.planId;
  }

  get provider(): string {
    return this.props.provider;
  }

  get providerSubscriptionId(): string | null {
    return this.props.providerSubscriptionId!;
  }

  get status(): SubscriptionStatus {
    return this.props.status;
  }

  get currentPeriodStart(): Date | null {
    return this.props.currentPeriodStart!;
  }

  get currentPeriodEnd(): Date | null {
    return this.props.currentPeriodEnd!;
  }

  get cancelledAtPeriodEnd(): boolean {
    return this.props.cancelledAtPeriodEnd;
  }

  get idempotencyKey(): string | null {
    return this.props.idempotencyKey!;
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
