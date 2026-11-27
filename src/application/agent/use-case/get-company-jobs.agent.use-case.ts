import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { IJobRepository } from '../../../domain/repositories/i-job.repository';
import { AppError } from '../../../shared/utils/app-errors.util';
import { CompanyMessages } from '../../../shared/constants/company-messages.constant';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { ErrorCode } from '../../../shared/constants/general-constants';
import { IGetCompanyJobsAgentUseCase } from '../interfaces/i-get-company-jobs-agent.use-case';

@injectable()
export class GetCompanyJobsAgentUseCase implements IGetCompanyJobsAgentUseCase {
  constructor(@inject(TYPES.IJobRepo) private jobRepo: IJobRepository) {}

  async execute(companyId: string) {
    if (!companyId) {
      throw new AppError(
        CompanyMessages.MISSING_ID,
        StatusCode.NOT_FOUND,
        ErrorCode.MISSING_ID
      );
    }

    const jobs = await this.jobRepo.findbyCompanyId(companyId);
    const jobList = jobs.map((job) => job.toJSON());
    return jobList;
  }
}
