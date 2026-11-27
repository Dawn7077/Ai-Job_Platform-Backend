import { z } from 'zod';
import { tool } from '@langchain/core/tools';
import { RunnableConfig } from '@langchain/core/runnables';
import { IGetCompanyJobsAgentUseCase } from '../../interfaces/i-get-company-jobs-agent.use-case';

export const createGetCompanyJobsTool = (
  getCompanyJobsUseCase: IGetCompanyJobsAgentUseCase
) => {
  return tool(
    async (_, config: RunnableConfig) => {
      try {
        const companyId = config.configurable?.companyId;
        if (!companyId) {
          return JSON.stringify({
            status: 'error',
            message: 'Company ID is missing from the context.',
          });
        }

        const jobs = await getCompanyJobsUseCase.execute(companyId);

        return JSON.stringify({
          status: 'success',
          jobs,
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
      name: 'get_company_jobs',
      description:
        'Fetches all job postings belonging to the current company so you can find job Ids, titles, and hiring context.',
      schema: z.object({}),
    }
  );
};
