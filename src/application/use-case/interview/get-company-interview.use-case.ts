import { inject, injectable } from 'inversify';
import { IInterviewRepository } from '../../../domain/repositories/i-interview.repository';
import { TYPES } from '../../../di/types';
import { IGetCompanyInterviewUC } from '../../interface/use-cases/company/i-get-company-interviews.use-case';
import { GetCompanyInterviewDTO } from '../../dtos/company/get-all-company-interviews.dto';
@injectable()
export class GetCompanyInterviewUC implements IGetCompanyInterviewUC {
  constructor(
    @inject(TYPES.IInterviewRepo)
    private interviewRepo: IInterviewRepository
  ) {}
  async execute(dto: GetCompanyInterviewDTO) {
    return await this.interviewRepo.findScheduledDetailsByCompanyId(dto);
  }
}
