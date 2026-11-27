import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { ICompanyProfileRepo } from '../../../domain/repositories/i-company-profile.repository';
import { AppError } from '../../../shared/utils/app-errors.util';
import { CandidateMessages } from '../../../shared/constants/candidate-message.constants';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { IGetCompanyProfileForCandidateUseCase } from '../../interface/use-cases/candidate/i-get-company-profile.use-case';
import { GetCompanyDetailsDTO } from '../../dtos/candidate/get-company-profile-details.dto';

@injectable()
export class GetCompanyProfileForCandidateUseCase implements IGetCompanyProfileForCandidateUseCase {
  constructor(
    @inject(TYPES.ICompanyProfileRepo)
    private companyProfileRepo: ICompanyProfileRepo
  ) {}

  async execute(dto: GetCompanyDetailsDTO) {
    const profile = await this.companyProfileRepo.findbyUserId(dto.companyId);
    if (!profile) {
      throw new AppError(
        CandidateMessages.PROFILE_NOT_FOUND,
        StatusCode.NOT_FOUND,
        'PROFILE_NOT_FOUND'
      );
    }
    return profile.toJSON();
  }
}
