import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { ICompanyProfileRepo } from '../../../domain/repositories/i-company-profile.repository';
import { IGetAllCompanyListUseCase } from '../../interface/use-cases/candidate/i-get-all-company-list.use-case';
import { GetCompanyListDTO } from '../../dtos/candidate/get-company-list.dto';

@injectable()
export class GetAllCompanyListUseCase implements IGetAllCompanyListUseCase {
  constructor(
    @inject(TYPES.ICompanyProfileRepo)
    private companyProfileRepo: ICompanyProfileRepo
  ) {}

  async execute(dto: GetCompanyListDTO) {
    const companies = await this.companyProfileRepo.findAllPaginated(dto);
    return companies;
  }
}
