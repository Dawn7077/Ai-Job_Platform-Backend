import { inject, injectable } from 'inversify';
import { IApplicationRepository } from '../../../domain/repositories/i-application.repository';
import { IJobRepository } from '../../../domain/repositories/i-job.repository';
import { AppError } from '../../../shared/utils/app-errors.util';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { TYPES } from '../../../di/types';
import { ApplicationDetailsParamDTO } from '../../dtos/company/application-details.dto';
import { CompanyMessages } from '../../../shared/constants/company-messages.constant';
import { ErrorCode } from '../../../shared/constants/general-constants';
import { R2StorageService } from '../../../infrastructure/services/r2-storage.service';

// get application details
@injectable()
export class GetCompanyApplicationDetailsUseCase {
  constructor(
    @inject(TYPES.IApplicationRepo)
    private applicationRepo: IApplicationRepository,
    @inject(TYPES.IJobRepo) private jobRepo: IJobRepository,
    @inject(TYPES.IR2StorageService) private r2Service: R2StorageService
  ) {}

  async execute(companyId: string, dto: ApplicationDetailsParamDTO) {
    const { jobId, id: applicationId } = dto;
    const job = await this.jobRepo.findById(jobId);
    if (!job) {
      throw new AppError(
        CompanyMessages.JOB_NOT_FOUND,
        StatusCode.NOT_FOUND,
        'NOT_FOUND'
      );
    }

    if (job.companyId !== companyId) {
      throw new AppError(
        CompanyMessages.UNAUTHORIZED_UPDATE_APPLICATION,
        StatusCode.FORBIDDEN,
        'FORBIDDEN'
      );
    }

    const applicationDetails =
      await this.applicationRepo.findDetailsByID(applicationId);

    if (!applicationDetails) {
      throw new AppError(
        CompanyMessages.APPLICATION_NOT_FOUND,
        StatusCode.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    if (applicationDetails.jobId !== jobId) {
      throw new AppError(
        CompanyMessages.APPLICATION_NOT_BELONG_TO_JOB,
        StatusCode.FORBIDDEN,
        ErrorCode.FORBIDDEN
      );
    }

    let resumeUrl;
    if (
      applicationDetails.resumeKey &&
      typeof applicationDetails.resumeKey === 'string'
    ) {
      resumeUrl = await this.r2Service.getPresignedReadUrl(
        applicationDetails.resumeKey
      );
    } else if (applicationDetails.candidate.candidateProfile?.resumeKey) {
      resumeUrl = await this.r2Service.getPresignedReadUrl(
        applicationDetails.candidate.candidateProfile?.resumeKey
      );
    }

    return { ...applicationDetails, resumeKey: resumeUrl };
  }
}
