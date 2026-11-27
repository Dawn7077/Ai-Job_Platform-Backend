import { DeleteInterviewDTO } from '../../../dtos/company/delete-interview.dto';

export interface IDeleteCompanyInterviewUC {
  execute(dto: DeleteInterviewDTO): Promise<void>;
}
