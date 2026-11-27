import { PaginatedCompanyApplicationResult } from '../../../dtos/company/applications.dto';
import { GetCompanyApplicationsByJobIdDTO } from '../../../dtos/company/get-applications-by-job-id.dto';

export interface IGetApplicationByJobIdUC {
  execute(
    dto: GetCompanyApplicationsByJobIdDTO
  ): Promise<PaginatedCompanyApplicationResult>;
}
