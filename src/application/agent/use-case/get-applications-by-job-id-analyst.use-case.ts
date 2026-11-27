import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { IApplicationRepository } from '../../../domain/repositories/i-application.repository';
import { CompanyMessages } from '../../../shared/constants/company-messages.constant';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { ErrorCode } from '../../../shared/constants/general-constants';
import { AppError } from '../../../shared/utils/app-errors.util';
import { IJobRepository } from '../../../domain/repositories/i-job.repository';
import { IGetApplicationsByJobIdAnalystUseCase } from '../interfaces/i-get-applications-by-job-id-analyst.use-case';

@injectable()
export class GetApplicationsByJobIdAnalystUseCase implements IGetApplicationsByJobIdAnalystUseCase {
  constructor(
    @inject(TYPES.IApplicationRepo)
    private applicationRepo: IApplicationRepository,
    @inject(TYPES.IJobRepo)
    private jobRepo: IJobRepository
  ) {}

  async execute(jobId: string, companyId: string) {
    if (!jobId || !companyId) {
      throw new AppError(
        CompanyMessages.MISSING_ID,
        StatusCode.NOT_FOUND,
        ErrorCode.MISSING_ID
      );
    }

    const job = await this.jobRepo.findById(jobId);
    if (!job || job.companyId !== companyId) {
      throw new AppError(
        CompanyMessages.UNAUTHORIZED,
        StatusCode.FORBIDDEN,
        ErrorCode.UNAUTHORIZED
      );
    }

    const applications = await this.applicationRepo.findByJobId(jobId);
    const applicationList = applications.map((app) => app.toJSON());
    return applicationList;
  }
}
