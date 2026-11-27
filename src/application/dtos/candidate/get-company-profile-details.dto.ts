import { z } from 'zod';

export const GetCompanyDetailsSchema = z.object({
  companyId: z.string().min(1, 'companyId is required'),
});

export type GetCompanyDetailsDTO = z.infer<typeof GetCompanyDetailsSchema>;
