import { PrismaClient } from '@prisma/client';
import {
  CompanyProfileItem,
  ICompanyProfileRepo,
} from '../../../domain/repositories/i-company-profile.repository';
import {
  CompanyProfile,
  CompanyProfileProps,
} from '../../../domain/entities/company-profile.entity';
import { CompanyProfileMapper } from '../mappers/company-profile.mapper';
import { inject, injectable } from 'inversify';
import { BaseRepository } from './base.repository';
import { TYPES } from '../../../di/types';

@injectable()
export class PrismaCompanyProfileRepo
  extends BaseRepository
  implements ICompanyProfileRepo
{
  constructor(
    @inject(TYPES.PrismaClient) protected readonly prisma: PrismaClient
  ) {
    super(prisma);
  }

  async findById(id: string): Promise<CompanyProfile | null> {
    const raw = await this.prisma.companyProfile.findUnique({
      where: { id },
    });
    if (!raw) return null;

    return CompanyProfileMapper.toDomain(raw);
  }

  async findbyUserId(userId: string): Promise<CompanyProfile | null> {
    const raw = await this.prisma.companyProfile.findUnique({
      where: { userId },
    });
    if (!raw) return null;

    return CompanyProfileMapper.toDomain(raw);
  }

  async findAll(): Promise<CompanyProfile[]> {
    const rawList = await this.prisma.companyProfile.findMany();
    return rawList.map((raw) => CompanyProfileMapper.toDomain(raw));
  }

  async upsertProfile(
    userId: string,
    data: Partial<CompanyProfileProps>
  ): Promise<CompanyProfile> {
    const raw = await this.prisma.companyProfile.upsert({
      where: { userId },
      update: {
        companyName: data.companyName,
        industry: data.industry,
        companySize: data.companySize,
        website: data.website,
        location: data.location,
        logoUrl: data.logoUrl,
        description: data.description,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
      create: {
        userId,
        companyName: data.companyName || '',
        industry: data.industry,
        companySize: data.companySize,
        website: data.website,
        location: data.location,
        description: data.description,
        logoUrl: data.logoUrl,
      },
    });

    return CompanyProfileMapper.toDomain(raw);
  }

  async findAllPaginated(params: {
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
  }> {
    const { search = '', industry = '', page = 1, limit = 10 } = params;

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Math.min(50, Number(limit) || 10));
    const skip = (safePage - 1) * safeLimit;

    const trimmedSearch = search.trim();
    const trimmedIndustry = industry.trim();

    const where = {
      ...(trimmedIndustry ? { industry: { contains: trimmedIndustry } } : {}),
      ...(trimmedSearch
        ? {
            OR: [
              { companyName: { contains: trimmedSearch } },
              { description: { contains: trimmedSearch } },
              { location: { contains: trimmedSearch } },
            ],
          }
        : {}),
    };

    const [records, total] = await Promise.all([
      this.prisma.companyProfile.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.companyProfile.count({ where }),
    ]);

    const items = records.map((record) =>
      CompanyProfileMapper.toDomain(record).toJSON()
    );

    const safeTotalPages = Math.ceil(total / safeLimit) || 1;

    return {
      items,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: safeTotalPages,
    };
  }
}
