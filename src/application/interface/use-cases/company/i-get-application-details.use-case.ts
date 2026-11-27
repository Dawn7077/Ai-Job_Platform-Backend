import {
  ApplicationDetailsParamDTO,
  ApplicationDetailsResult,
} from '../../../dtos/company/application-details.dto';

// application details
export interface IGetApplication_Company {
  execute(
    companyId: string,
    dto: ApplicationDetailsParamDTO
  ): Promise<ApplicationDetailsResult | null>;
}
