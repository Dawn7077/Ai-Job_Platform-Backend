import { z } from 'zod';

export const EvaluateJobOpportunitySchema = z.object({
  // companyId: z.string().min(1, 'Company Id is required'),
  candidateId: z.string().min(1, 'Candidate Id is required'),
  jobId: z.string().min(1, 'Job Id is required'),
});

export type EvaluateJobOpportunityDTO = z.infer<
  typeof EvaluateJobOpportunitySchema
>;

export interface IEvaluateJobOpportunityUseCase {
  execute(dto: { jobId: string; candidateId: string }): Promise<any>;
}
