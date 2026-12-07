import { inject, injectable } from 'inversify';
import {
  IInterviewRepository,
  PaginatedCandidateInterviewResult,
} from '../../../domain/repositories/i-interview.repository';
import {
  GetCandidateInterviewsInput,
  IGetCandidateInterviewUC,
} from '../../interface/use-cases/candidate/i-get-candidate-interview.use-case';
import { TYPES } from '../../../di/types';

@injectable()
export class GetCandidateInterviewUC implements IGetCandidateInterviewUC {
  constructor(
    @inject(TYPES.IInterviewRepo)
    private interviewRepo: IInterviewRepository
  ) {}
  async execute(
    input: GetCandidateInterviewsInput
  ): Promise<PaginatedCandidateInterviewResult> {
    return this.interviewRepo.findPaginatedByCandidateId({
      candidateId: input.candidateId,
      page: input.page ?? 1,
      limit: input.limit ?? 10,
      search: input.search ?? '',
    });
  }
}
