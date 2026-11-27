export interface IGetCompanyJobsAgentUseCase {
  execute(companyId: string): Promise<
    {
      id: string;
      companyId: string;
      title: string;
      jobType: 'REMOTE' | 'HYBRID' | 'ONSITE';
      description: string;
      skills: string[];
      salaryMax: number;
      salaryMin: number;
      experienceMax: number | null;
      experienceMin: number | null;
      status: 'OPEN' | 'CLOSED';
      createdAt: Date;
      updatedAt: Date;
    }[]
  >;
}
