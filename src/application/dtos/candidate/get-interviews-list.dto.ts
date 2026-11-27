import { z } from 'zod';

export const GetCandidateInterviewListSchema = z.object({
  page: z
    .string()
    .optional()
    .default('1')
    .transform((val) => parseInt(val, 10)),
  limit: z
    .string()
    .optional()
    .default('10')
    .transform((val) => parseInt(val, 10)),
  search: z.string().optional(),
  industry: z.string().optional(),
});

export type GetCandidateInterviewListDTO = z.infer<
  typeof GetCandidateInterviewListSchema
>;
