import { z } from 'zod';

export const CreateCheckoutSessionSchema = z.object({
  userId: z.string().trim().min(1, 'User Id is required'),
  userEmail: z.string().trim().email('Valid email is required').optional(),
  planCode: z.string().trim().min(1, 'Plan code is required'),
  idempotencyKey: z.string().trim().min(1).max(255).optional(),
});

export type CreateCheckoutSessionDTO = z.infer<
  typeof CreateCheckoutSessionSchema
>;
