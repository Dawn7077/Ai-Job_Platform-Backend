import { GetCompanyDetailsDTO } from '../../../dtos/candidate/get-company-profile-details.dto';

export interface IGetCompanyProfileForCandidateUseCase {
  execute(dto: GetCompanyDetailsDTO): Promise<{
    id?: string | undefined;
    userId: string;
    companyName: string;
    industry: string;
    companySize?: string | undefined;
    website?: string | undefined;
    location?: string | undefined;
    description?: string | undefined;
    logoUrl?: string | undefined;
    averageRating?: number | undefined;
    totalReviewCount?: number | undefined;
    interviewScoreAvg?: number | undefined;
    cultureScoreAvg?: number | undefined;
    communicationScoreAvg?: number | undefined;
    createdAt?: Date | undefined;
    updatedAt?: Date | undefined;
  }>;
}
