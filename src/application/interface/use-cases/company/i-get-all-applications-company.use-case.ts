import {
  GetCompanyApplicationsRequestDTO,
  PaginatedCompanyApplicationResult,
} from '../../../dtos/company/applications.dto';

//all application for company

export interface IGetAllApplications_Company {
  execute(
    dto: GetCompanyApplicationsRequestDTO
  ): Promise<PaginatedCompanyApplicationResult>;
}
