import { inject, injectable } from 'inversify';
import { ApplicationStage } from '../../../domain/entities/application.entity';
import { Interview } from '../../../domain/entities/interview.entity';
import { IApplicationRepository } from '../../../domain/repositories/i-application.repository';
import { IInterviewRepository } from '../../../domain/repositories/i-interview.repository';
import { IScheduleInterviewUC } from '../../interface/use-cases/company/i-schedule-interview.use-case';
import { TYPES } from '../../../di/types';
import { ScheduleInterviewPayloadDTO } from '../../dtos/company/schedule-interview.dto';
import { AppError } from '../../../shared/utils/app-errors.util';
import { StatusCode } from '../../../shared/constants/status-code.constant';

@injectable()
export class ScheduleInterviewUC implements IScheduleInterviewUC {
  constructor(
    @inject(TYPES.IInterviewRepo)
    private interviewRepo: IInterviewRepository,
    @inject(TYPES.IApplicationRepo)
    private applicationRepo: IApplicationRepository
  ) {}
  async execute(payload: ScheduleInterviewPayloadDTO) {
    const interview = new Interview({
      applicationId: payload.applicationId,
      candidateId: payload.candidateId,
      companyId: payload.companyId,
      scheduledAt: payload.scheduledAt,
    });
    const totalInterviews = await this.interviewRepo.findByCompanyId(
      payload.companyId
    );
    const todayTime = new Date();
    console.log(todayTime);

    totalInterviews.filter((interview) => interview.createdAt > todayTime);
    if (totalInterviews.length > 5) {
      throw new AppError(
        'User Cannot schedule more that 5 interviews',
        StatusCode.TOO_MANY_REQUEST,
        'TOO_MANY_SCHEDULING'
      );
    }
    const savedInterview = await this.interviewRepo.create(interview);
    //find the no of interviews per company user

    const updatedApplication = await this.applicationRepo.updateApplication(
      payload.applicationId,
      ApplicationStage.INTERVIEW
    );

    return {
      interview: savedInterview,
      application: updatedApplication,
    };
  }
}
