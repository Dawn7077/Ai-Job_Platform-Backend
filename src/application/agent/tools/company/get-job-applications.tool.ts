import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { IGetApplicationsByJobIdAnalystUseCase } from '../../interfaces/i-get-applications-by-job-id-analyst.use-case';
import { RunnableConfig } from '@langchain/core/runnables';

export const createGetApplicationsByJobIdTool = (
  getApplicationsUseCase: IGetApplicationsByJobIdAnalystUseCase
) => {
  return tool(
    async ({ jobId }, config: RunnableConfig) => {
      try {
        const companyId = config.configurable?.companyId;
        if (!companyId || !jobId) {
          return JSON.stringify({
            status: 'error',
            message:
              'Both companyId and jobId are required to fetch applications.',
          });
        }

        const applications = await getApplicationsUseCase.execute(
          jobId,
          companyId
        );

        return JSON.stringify({
          status: 'success',
          jobId,
          applications,
        });
      } catch (error) {
        return JSON.stringify({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Error on fetching company jobs',
        });
      }
    },
    {
      name: 'get_applications_by_jobId',
      description:
        'Fetches all applications submitted for a specific job posting ID, including applicant IDs and application details.',
      schema: z.object({
        jobId: z
          .string()
          .describe(
            'The ID of the job posting for which we are fetching the applications.'
          ),
      }),
    }
  );
};
