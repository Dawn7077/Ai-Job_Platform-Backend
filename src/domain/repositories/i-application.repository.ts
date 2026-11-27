import { ApplicationDetailsResult } from '../../application/dtos/company/application-details.dto';
import { PaginatedCompanyApplicationResult } from '../../application/dtos/company/applications.dto';
import { Application, ApplicationStage } from '../entities/application.entity';
import { JobStatus, JobTypes } from '../entities/job.entity';

export interface CreateApplicationInputDTO {
  jobId: string;
  candidateId: string;
  resumeKey?: string;
  matchScore?: number;
}

export interface IApplicationRepository {
  create(data: CreateApplicationInputDTO): Promise<Application>;
  findByCandidateAndJob(
    candidateId: string,
    jobId: string
  ): Promise<Application | null>;
  findByCandidateId(candidateId: string): Promise<Application[]>;
  findByJobId(jobId: string): Promise<Application[]>;
  findById(applicationId: string): Promise<Application | null>;
  findByJobIdPaginated(params: {
    jobId: string;
    stage?: ApplicationStage;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedCompanyApplicationResult>;
  findPaginatedByCompanyId(params: {
    page: number;
    limit: number;
    search: string;
    companyId: string;
  }): Promise<PaginatedCompanyApplicationResult>;

  findByCompanyId(companyId: string): Promise<Application[]>;
  updateApplication(
    applicationId: string,
    stage: ApplicationStage
  ): Promise<Application>;
  findDetailsByID(
    applicationId: string
  ): Promise<ApplicationDetailsResult | null>;
}
