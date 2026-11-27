import { Job } from '../entities/job.entity';

export interface JobJsonItems {
  id: string;
  companyId: string;
  title: string;
  jobType: 'REMOTE' | 'HYBRID' | 'ONSITE';
  description: string;
  skills: string[];
  salaryMax: number;
  salaryMin: number;
  experienceMax: number | null;
  experienceMin: number | null;
  status: 'OPEN' | 'CLOSED';
  createdAt: Date;
  updatedAt: Date;
}

export interface IJobRepository {
  create(job: Job): Promise<Job>;
  findById(id: string): Promise<Job | null>;
  findbyCompanyId(companyId: string): Promise<Job[]>;
  findAll(): Promise<Job[]>;
  findByType(companyId: string, jobtype: string): Promise<Job[]>;
  deleteJob(id: string): Promise<void>;
  updateJob(job: Job): Promise<Job>;
  findPaginatedByCompanyId(params: {
    companyId: string;
    search: string;
    page: number;
    limit: number;
  }): Promise<{
    items: JobJsonItems[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
}
