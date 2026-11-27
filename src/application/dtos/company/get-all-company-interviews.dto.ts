import { z } from 'zod';

export const GetCompanyInterviewSchema = z.object({
  companyId: z.string().min(1, 'Company Id is required'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional().default(''),
});

export type GetCompanyInterviewDTO = z.infer<typeof GetCompanyInterviewSchema>;

export interface PaginatedCompanyInterviewResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
