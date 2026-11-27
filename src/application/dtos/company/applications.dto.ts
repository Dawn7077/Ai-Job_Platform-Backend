import { ApplicationStage } from '@prisma/client';
import { z } from 'zod';

export const GetCompanyApplicationsSchema = z.object({
  // status:z.enum(['APPLIED',"SCREENING","SHORTLISTED","INTERVIEW","OFFER","HIRED","REJECTED","WITHDRAWN",])
  companyId: z.string().min(1, 'Company Id is required'),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  search: z.string().trim().optional().default(''),
});

export type GetCompanyApplicationsRequestDTO = z.infer<
  typeof GetCompanyApplicationsSchema
>;

// by jobID
export const C_GetApplicationsByJobIDSchema = z.object({
  status: z.enum([
    'APPLIED',
    'SCREENING',
    'SHORTLISTED',
    'INTERVIEW',
    'OFFER',
    'HIRED',
    'REJECTED',
    'WITHDRAWN',
  ]),
});
export type C_GetApplicationsByJobIDRequestDTO = z.infer<
  typeof C_GetApplicationsByJobIDSchema
>;

export interface CompanyApplicationListItem {
  id: string;
  jobId: string;
  candidateId: string;
  stage: ApplicationStage;
  resumeKey: string | null;
  matchScore: number | null;
  createdAt: Date;
  candidate: {
    name: string;
    email: string;
    candidateProfile: {
      lastName: string;
      firstName: string;
      phone: string | null;
    } | null;
  };
  job: {
    title: string;
  };
}

export interface PaginatedCompanyApplicationResult {
  items: CompanyApplicationListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
