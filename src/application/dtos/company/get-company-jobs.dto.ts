import { z } from 'zod';

export const GetCompanyJobsSchema = z.object({
  companyId: z.string().min(1, 'Company Id is required'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional().default(''),
});

export type GetCompanyJobsDTO = z.infer<typeof GetCompanyJobsSchema>;

export interface PaginatedCompanyJobsResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
