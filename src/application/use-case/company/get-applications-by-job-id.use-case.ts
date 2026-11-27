import { inject, injectable } from 'inversify';
import { IApplicationRepository } from '../../../domain/repositories/i-application.repository';
import { IJobRepository } from '../../../domain/repositories/i-job.repository';
import { IUserRepository } from '../../../domain/repositories/i-user.repository';
import { AppError } from '../../../shared/utils/app-errors.util';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { IGetApplicationByJobIdUC } from '../../interface/use-cases/company/i-get-applications-by-jobId.use-case';
import { TYPES } from '../../../di/types';
import { CompanyMessages } from '../../../shared/constants/company-messages.constant';
import { ErrorCode } from '../../../shared/constants/general-constants';
import { GetCompanyApplicationsByJobIdDTO } from '../../dtos/company/get-applications-by-job-id.dto';

// get all applications per jobs for a company
@injectable()
export class GetApplicationByJobIdUseCase implements IGetApplicationByJobIdUC {
  constructor(
    @inject(TYPES.IApplicationRepo)
    private applicationRepo: IApplicationRepository,
    @inject(TYPES.IUserRepository) private userRepo: IUserRepository,
    @inject(TYPES.IJobRepo) private jobRepo: IJobRepository
  ) {}

  async execute(dto: GetCompanyApplicationsByJobIdDTO) {
    const company = await this.userRepo.findById(dto.companyId);
    if (!company) {
      throw new AppError(
        CompanyMessages.UNAUTHORIZED,
        StatusCode.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }
    const job = await this.jobRepo.findById(dto.jobId);
    if (!job) {
      throw new AppError(
        CompanyMessages.JOB_NOT_FOUND,
        StatusCode.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    const res = await this.applicationRepo.findByJobIdPaginated(dto);
    return res;
  }
}
