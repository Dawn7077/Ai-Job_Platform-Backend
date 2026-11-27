import { PaginatedCandidateInterviewResult } from '../../../../domain/repositories/i-interview.repository';
export interface GetCandidateInterviewsInput {
  candidateId: string;
  page?: number;
  limit?: number;
  search?: string;
}
export interface IGetCandidateInterviewUC {
  execute(
    dto: GetCandidateInterviewsInput
  ): Promise<PaginatedCandidateInterviewResult>;
}
