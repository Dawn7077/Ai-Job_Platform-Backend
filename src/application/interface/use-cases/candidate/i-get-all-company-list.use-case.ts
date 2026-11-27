import { CompanyProfileItem } from '../../../../domain/repositories/i-company-profile.repository';
import { GetCompanyListDTO } from '../../../dtos/candidate/get-company-list.dto';

export interface IGetAllCompanyListUseCase {
  execute(dto: GetCompanyListDTO): Promise<{
    items: CompanyProfileItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
}
//
