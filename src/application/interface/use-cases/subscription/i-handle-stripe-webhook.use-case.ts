export interface HandleWebhookResult {
  received: boolean;
  deduplicated: boolean;
}

export interface IHandleStripeWebhookUseCase {
  execute(
    rawBody: Buffer | string,
    signature: string
  ): Promise<HandleWebhookResult>;
}
