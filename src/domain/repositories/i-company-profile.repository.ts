import {
  CompanyProfile,
  CompanyProfileProps,
} from '../entities/company-profile.entity';

export interface CompanyProfileItem {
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
}

export interface ICompanyProfileRepo {
  findById(id: string): Promise<CompanyProfile | null>;
  findbyUserId(userId: string): Promise<CompanyProfile | null>;
  findAll(): Promise<CompanyProfile[]>;
  upsertProfile(
    userId: string,
    data: Partial<CompanyProfileProps>
  ): Promise<CompanyProfile>;
  findAllPaginated(params: {
    search?: string;
    industry?: string;
    page?: number;
    limit?: number;
    candidateId?: string;
  }): Promise<{
    items: CompanyProfileItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
}
