import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { RunnableConfig } from '@langchain/core/runnables';
import { IEvaluateJobOpportunityUseCase } from '../../interfaces/i-evaluate-job-opportunity.use-case';

export const createEvaluateJobOpportunityTool = (
  evaluateJobUseCase: IEvaluateJobOpportunityUseCase
) => {
  return tool(
    async (input: { jobId: string }, config: RunnableConfig) => {
      const candidateId = config.configurable?.candidateId;
      if (!candidateId) {
        return JSON.stringify({
          status: 'error',
          message: 'Candidate ID is missing from execution context.',
        });
      }

      try {
        const evaluation = await evaluateJobUseCase.execute({
          jobId: input.jobId,
          candidateId,
        });

        return JSON.stringify({
          status: 'success',
          opportunityEvaluation: evaluation,
        });
      } catch (error) {
        return JSON.stringify({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Error evaluating job opportunity',
        });
      }
    },
    {
      name: 'evaluate_job_opportunity',
      description:
        'Evaluates a specific job posting and company reviews against the candidate profile and resume PDF text to determine if it is a good career opportunity. Use this when the candidate asks whether a job is right for them, checks company reviews, or asks if they should apply.',
      schema: z.object({
        jobId: z.string().describe('The ID of the job posting to evaluate.'),
      }),
    }
  );
};
