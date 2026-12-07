export enum PaymentStatus {
  INITIATED = 'INITIATED',
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export interface PaymentTransactionProps {
  id?: string;
  userId: string;
  subscriptionId?: string | null;
  providerPaymentId: string; //stripecheckoutsessionId
  providerOrderId?: string | null; //stripe_actual_user_payment_Id
  amount: number;
  currency?: string;
  status?: PaymentStatus;
  failureReason?: string | null;
  paidAt?: Date | null;
  createdAt?: Date;
}

export class PaymentTransaction {
  private props: Required<
    Pick<
      PaymentTransactionProps,
      | 'id'
      | 'userId'
      | 'providerPaymentId'
      | 'amount'
      | 'currency'
      | 'status'
      | 'createdAt'
    >
  > &
    Pick<
      PaymentTransactionProps,
      'subscriptionId' | 'providerOrderId' | 'failureReason' | 'paidAt'
    >;

  constructor(props: PaymentTransactionProps) {
    this.props = {
      id: props.id ?? crypto.randomUUID(),
      subscriptionId: props.subscriptionId ?? null,
      userId: props.userId,
      providerPaymentId: props.providerPaymentId,
      providerOrderId: props.providerOrderId ?? null,
      amount: props.amount,
      currency: props.currency ?? 'INR',
      status: props.status ?? PaymentStatus.INITIATED,
      failureReason: props.failureReason ?? null,
      paidAt: props.paidAt ?? null,
      createdAt: props.createdAt ?? new Date(),
    };
  }

  markAsSucceeded(providerPaymentId: string, paidAt: Date): void {
    this.props.providerPaymentId = providerPaymentId;
    this.props.status = PaymentStatus.SUCCEEDED;
    this.props.failureReason = null;
    this.props.paidAt = paidAt;
  }

  markFailed(reason: string, providerPaymentId?: string): void {
    if (providerPaymentId) {
      this.props.providerPaymentId = providerPaymentId;
    }
    this.props.status = PaymentStatus.FAILED;
    this.props.failureReason = reason;
  }

  get id() {
    return this.props.id;
  }
  get subscriptionId() {
    return this.props.subscriptionId;
  }
  get userId() {
    return this.props.userId;
  }
  get providerPaymentId() {
    return this.props.providerPaymentId;
  }
  get providerOrderId() {
    return this.props.providerOrderId;
  }
  get amount() {
    return this.props.amount;
  }
  get currency() {
    return this.props.currency;
  }
  get status() {
    return this.props.status;
  }
  get failureReason() {
    return this.props.failureReason;
  }
  get paidAt() {
    return this.props.paidAt;
  }
  get createdAt() {
    return this.props.createdAt;
  }

  toJSON() {
    return { ...this.props };
  }
}
