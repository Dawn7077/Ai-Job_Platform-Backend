import { Interview, InterviewStatusType } from '../entities/interview.entity';
import { InterviewEvaluation } from '../entities/interview-evaluation.entity';
import { ApplicationStage, InterviewStatus } from '@prisma/client';
import { PaginatedCompanyInterviewResult } from '../../application/dtos/company/get-all-company-interviews.dto';

export interface ScheduledCompanyInterviewDetails {
  id: string;
  roomKey: string;
  scheduledAt: Date;
  status: InterviewStatusType;
  candidate: {
    name: string;
    candidateProfile: {
      firstName: string;
      lastName: string;
    } | null;
  };
  application: {
    stage: ApplicationStage;
    job: {
      title: string;
    };
  };
}

export interface CandidateInterviewDetails {
  id: string;
  applicationId: string;
  companyId: string;
  roomKey: string;
  scheduledAt: Date;
  status: InterviewStatus;
  application: {
    stage: string;
    matchScore: number | null;
    job: {
      id: string;
      title: string;
      jobType: string;
      salaryMin: number;
      salaryMax: number;
    };
  };
  company: {
    id: string;
    name: string;
    companyProfile: {
      companyName: string;
      industry: string | null;
      location: string | null;
      logoUrl: string | null;
    } | null;
  };
}

export interface PaginatedCandidateInterviewResult {
  items: CandidateInterviewDetails[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IInterviewRepository {
  create(interview: Interview): Promise<Interview>;
  findByRoomKey(roomKey: string): Promise<Interview | null>;
  findById(id: string): Promise<Interview | null>;
  findByCandidateId(id: string): Promise<Interview[]>;
  findByCompanyId(id: string): Promise<Interview[]>;
  findScheduledDetailsByCompanyId(params: {
    companyId: string;
    page: number;
    limit: number;
    search?: string;
  }): Promise<
    PaginatedCompanyInterviewResult<ScheduledCompanyInterviewDetails>
  >;
  updateStatus(id: string, status: InterviewStatusType): Promise<void>;
  createEvaluation(
    evaluation: InterviewEvaluation
  ): Promise<InterviewEvaluation>;
  deleteById(id: string): Promise<void>;
  findPaginatedByCandidateId(params: {
    candidateId: string;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedCandidateInterviewResult>;
}
