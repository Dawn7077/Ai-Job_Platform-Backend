import { z } from 'zod';

export const CreateSubscriptionPlanSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Code is required')
    .max(50, 'Plan code must be 50 characters or fewer'),
  name: z.string().trim().min(1, 'name is required'),
  description: z.string().trim().max(500).optional(),
  amount: z.coerce
    .number({ message: 'Valid amount is requried.' })
    .nonnegative('Amount cannot be negative'),
  currency: z
    .string()
    .trim()
    .min(3, 'Currency is required')
    .max(3, 'Currency must be 3-letter ISO code')
    .default('INR')
    .transform((val) => val.toUpperCase()),
  interval: z.enum(['MONTHLY', 'YEARLY'], {
    message: 'Interval must be either YEARLY or MONTHLY',
  }),
  aiFeatureJson: z.record(z.string(), z.unknown()).optional().default({}),
  syncWithStripe: z.boolean().optional().default(true),
});

export type CreateSubscriptionPlanDTO = z.infer<
  typeof CreateSubscriptionPlanSchema
>;
