import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { IInterviewRepository } from '../../../domain/repositories/i-interview.repository';
import { AppError } from '../../../shared/utils/app-errors.util';
import { CompanyMessages } from '../../../shared/constants/company-messages.constant';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { IDeleteCompanyInterviewUC } from '../../interface/use-cases/company/i-delete-company-interview.use-case';
import { DeleteInterviewDTO } from '../../dtos/company/delete-interview.dto';

@injectable()
export class DeleteCompanyInterviewUC implements IDeleteCompanyInterviewUC {
  constructor(
    @inject(TYPES.IInterviewRepo)
    private interviewRepo: IInterviewRepository
  ) {}
  async execute(dto: DeleteInterviewDTO) {
    const interview = await this.interviewRepo.findById(dto.id);
    if (!interview || interview.companyId !== dto.companyId) {
      throw new AppError(
        CompanyMessages.UNAUTHORIZED_DELETE,
        StatusCode.UNAUTHORIZED,
        'UNAUTHORIZED_DELETE'
      );
    }
    return await this.interviewRepo.deleteById(dto.id);
  }
}
