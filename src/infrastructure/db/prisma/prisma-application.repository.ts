import { PrismaClient } from '@prisma/client';
import {
  CreateApplicationInputDTO,
  IApplicationRepository,
} from '../../../domain/repositories/i-application.repository';
import {
  Application,
  ApplicationStage as JobAppStage,
} from '../../../domain/entities/application.entity';
import { ApplicationMapper } from '../mappers/application.mapper';
import { inject, injectable } from 'inversify';
import { BaseRepository } from './base.repository';
import { TYPES } from '../../../di/types';
import { PaginatedCompanyApplicationResult } from '../../../application/dtos/company/applications.dto';
import { ApplicationDetailsResult } from '../../../application/dtos/company/application-details.dto';

@injectable()
export class PrismaApplicationRepo
  extends BaseRepository
  implements IApplicationRepository
{
  constructor(
    @inject(TYPES.PrismaClient) protected readonly prisma: PrismaClient
  ) {
    super(prisma);
  }

  async create(data: CreateApplicationInputDTO): Promise<Application> {
    const raw = await this.prisma.application.create({
      data: {
        jobId: data.jobId,
        candidateId: data.candidateId,
        resumeKey: data.resumeKey ?? null,
        matchScore: data.matchScore ?? 0.0,
        stage: JobAppStage.APPLIED,
      },
    });

    return ApplicationMapper.toDomain(raw);
  }

  async findByCandidateAndJob(
    candidateId: string,
    jobId: string
  ): Promise<Application | null> {
    const raw = await this.prisma.application.findUnique({
      where: {
        candidate_job_unique: { candidateId, jobId }, // how can we use this here and what is this is it a index candidate_job_unique
      },
    });
    return raw ? ApplicationMapper.toDomain(raw) : null;
  }

  async findByCandidateId(candidateId: string): Promise<Application[]> {
    const records = await this.prisma.application.findMany({
      where: { candidateId },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((record) => ApplicationMapper.toDomain(record));
  }

  async findByJobId(jobId: string): Promise<Application[]> {
    console.log('findByJobId-prisma=>', jobId);
    const records = await this.prisma.application.findMany({
      where: { jobId },
      orderBy: { createdAt: 'desc' },
    });

    return records.map((record) => ApplicationMapper.toDomain(record));
  }

  async findByJobIdPaginated(params: {
    jobId: string;
    stage?: JobAppStage;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedCompanyApplicationResult> {
    const { jobId, stage, search = '', page = 1, limit = 10 } = params;
    const trimmedSearch = search?.trim();
    const skip = (page - 1) * limit;
    const where = {
      jobId,
      ...(stage ? { stage } : {}),
      ...(trimmedSearch
        ? {
            OR: [
              { candidate: { name: { contains: trimmedSearch } } },
              { candidate: { email: { contains: trimmedSearch } } },
              {
                candidate: {
                  candidateProfile: {
                    is: {
                      OR: [
                        {
                          firstName: {
                            contains: trimmedSearch,
                          },
                        },
                        {
                          lastName: {
                            contains: trimmedSearch,
                          },
                        },
                      ],
                    },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          jobId: true,
          candidateId: true,
          stage: true,
          resumeKey: true,
          matchScore: true,
          createdAt: true,
          candidate: {
            select: {
              name: true,
              email: true,
              candidateProfile: {
                select: {
                  firstName: true,
                  lastName: true,
                  phone: true,
                },
              },
            },
          },
          job: {
            select: {
              title: true,
            },
          },
        },
      }),
      this.prisma.application.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async findById(applicationId: string): Promise<Application | null> {
    const record = await this.prisma.application.findUnique({
      where: { id: applicationId },
    });
    return record ? ApplicationMapper.toDomain(record) : null;
  }

  async findByCompanyId(companyId: string): Promise<Application[]> {
    const records = await this.prisma.application.findMany({
      where: {
        job: {
          companyId: companyId,
          // select applications.* from applications
          // join jobs on jobs.id = applications.jobId
          // where jobs.companyId = 'companyId'
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((record) => ApplicationMapper.toDomain(record));
  }

  async updateApplication(
    applicationId: string,
    stage: JobAppStage
  ): Promise<Application> {
    const updatedRecord = await this.prisma.application.update({
      where: { id: applicationId },
      // data:data(Object type)
      data: { stage },
    });

    return ApplicationMapper.toDomain(updatedRecord);
  }

  async findPaginatedByCompanyId(params: {
    page: number;
    limit: number;
    search: string;
    companyId: string;
  }): Promise<PaginatedCompanyApplicationResult> {
    const { companyId, page, limit, search = '' } = params;
    const skip = (page - 1) * limit;
    const trimmedSearch = search.trim();

    const where = {
      job: {
        companyId,
      },
      ...(trimmedSearch
        ? {
            OR: [
              { candidate: { name: { contains: trimmedSearch } } },
              { candidate: { email: { contains: trimmedSearch } } },
              {
                candidate: {
                  candidateProfile: {
                    is: {
                      OR: [
                        {
                          firstName: {
                            contains: trimmedSearch,
                          },
                        },
                        {
                          lastName: {
                            contains: trimmedSearch,
                          },
                        },
                      ],
                    },
                  },
                },
              },
              {
                job: {
                  title: { contains: trimmedSearch },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          jobId: true,
          candidateId: true,
          stage: true,
          resumeKey: true,
          matchScore: true,
          createdAt: true,
          candidate: {
            select: {
              name: true,
              email: true,
              candidateProfile: {
                select: {
                  firstName: true,
                  lastName: true,
                  phone: true,
                },
              },
            },
          },
          job: {
            select: {
              title: true,
            },
          },
        },
      }),
      this.prisma.application.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async findDetailsByID(
    applicationId: string
  ): Promise<ApplicationDetailsResult | null> {
    const raw = await this.prisma.application.findUnique({
      where: { id: applicationId },
      select: {
        id: true,
        jobId: true,
        candidateId: true,
        stage: true,
        resumeKey: true,
        matchScore: true,
        createdAt: true,
        updatedAt: true,
        job: {
          select: {
            id: true,
            companyId: true,
            title: true,
            jobType: true,
            salaryMax: true,
            salaryMin: true,
            experienceMax: true,
            experienceMin: true,
            status: true,
          },
        },
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            candidateProfile: {
              select: {
                firstName: true,
                lastName: true,
                phone: true,
                webSiteUrl: true,
                githubUrl: true,
                linkedinUrl: true,
                skills: true,
                experience: true,
                education: true,
                resumeKey: true,
                internalTechScoreAvg: true,
                internalCommScoreAvg: true,
                internalCultureScoreAvg: true,
              },
            },
          },
        },
      },
    });

    if (!raw) return null;

    return {
      ...raw,
      candidate: {
        ...raw.candidate,
        candidateProfile: raw.candidate.candidateProfile
          ? {
              ...raw.candidate.candidateProfile,
              skills: Array.isArray(raw.candidate.candidateProfile.skills)
                ? (raw.candidate.candidateProfile.skills as string[])
                : null,
            }
          : null,
      },
    };
  }
}
