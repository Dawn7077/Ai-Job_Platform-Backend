import { z } from 'zod';
import { ApplicationStage } from '../../../domain/entities/application.entity';

export const GetCompanyApplicationsByJobIdSchema = z.object({
  companyId: z.string().min(1, 'Company Id is required'),
  jobId: z.string().min(1, 'Job Id is required'),
  status: z.nativeEnum(ApplicationStage).optional(),
  search: z.string().trim().optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type GetCompanyApplicationsByJobIdDTO = z.infer<
  typeof GetCompanyApplicationsByJobIdSchema
>;

export interface PaginatedCompanyInterviewResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
