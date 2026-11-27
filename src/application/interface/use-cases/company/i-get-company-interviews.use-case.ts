import { ScheduledCompanyInterviewDetails } from '../../../../domain/repositories/i-interview.repository';
import {
  GetCompanyInterviewDTO,
  PaginatedCompanyInterviewResult,
} from '../../../dtos/company/get-all-company-interviews.dto';

export interface IGetCompanyInterviewUC {
  execute(
    dto: GetCompanyInterviewDTO
  ): Promise<PaginatedCompanyInterviewResult<ScheduledCompanyInterviewDetails>>;
}
