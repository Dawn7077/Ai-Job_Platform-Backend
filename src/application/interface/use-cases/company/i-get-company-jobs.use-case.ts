import { Job } from '../../../../domain/entities/job.entity';
import { JobJsonItems } from '../../../../domain/repositories/i-job.repository';
import { GetCompanyJobsDTO } from '../../../dtos/company/get-company-jobs.dto';

export interface IGetJOBCompany {
  execute(dto: GetCompanyJobsDTO): Promise<{
    items: JobJsonItems[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
}

export interface IGetJOBTypeCompany {
  execute(
    companyId: string,
    jobType: 'REMOTE' | 'HYBRID' | 'ONSITE'
  ): Promise<{
    totalJobs: Job[];
    jobList: {
      id: string;
      companyId: string;
      title: string;
      jobType: 'REMOTE' | 'HYBRID' | 'ONSITE';
      description: string;
      skills: string[];
      salaryMax: number;
      salaryMin: number;
      status: 'OPEN' | 'CLOSED';
      createdAt: Date;
      updatedAt: Date;
    }[];
  }>;
}
