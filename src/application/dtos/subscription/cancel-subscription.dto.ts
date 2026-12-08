import { z } from 'zod';

export const CancelSubscriptionSchema = z.object({
  userId: z.string().trim().min(1, 'User Id is required'),
  cancelImmediately: z.coerce.boolean().optional().default(false),
});

export type CancelSubscriptionDTO = z.infer<typeof CancelSubscriptionSchema>;
