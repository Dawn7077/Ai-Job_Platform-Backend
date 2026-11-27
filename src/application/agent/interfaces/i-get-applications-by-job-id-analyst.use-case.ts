import { ApplicationProps } from '../../../domain/entities/application.entity';

export interface IGetApplicationsByJobIdAnalystUseCase {
  execute(jobId: string, companyId: string): Promise<ApplicationProps[]>;
}
