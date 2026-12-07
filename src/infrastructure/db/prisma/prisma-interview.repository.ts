import { InterviewStatus, PrismaClient } from '@prisma/client';
import {
  IInterviewRepository,
  PaginatedCandidateInterviewResult,
  ScheduledCompanyInterviewDetails,
} from '../../../domain/repositories/i-interview.repository';
import {
  Interview,
  InterviewStatusType,
} from '../../../domain/entities/interview.entity';
import { InterviewEvaluation } from '../../../domain/entities/interview-evaluation.entity';
import { InterviewMapper } from '../mappers/interview.mapper';
import { inject, injectable } from 'inversify';
import { BaseRepository } from './base.repository';
import { TYPES } from '../../../di/types';
import { PaginatedCompanyInterviewResult } from '../../../application/dtos/company/get-all-company-interviews.dto';

@injectable()
export class PrismaInterviewRepo
  extends BaseRepository
  implements IInterviewRepository
{
  constructor(
    @inject(TYPES.PrismaClient) protected readonly prisma: PrismaClient
  ) {
    super(prisma);
  }

  async create(interview: Interview): Promise<Interview> {
    const raw = interview.toJSON();
    const created = await this.prisma.interview.create({
      data: {
        id: raw.id,
        applicationId: raw.applicationId,
        candidateId: raw.candidateId,
        companyId: raw.companyId,
        roomKey: raw.roomKey,
        scheduledAt: raw.scheduledAt,
        status: raw.status as InterviewStatus,
      },
    });

    return InterviewMapper.toDomain(created);
  }

  async findByRoomKey(roomKey: string): Promise<Interview | null> {
    const record = await this.prisma.interview.findUnique({
      where: { roomKey },
    });
    if (!record) return null;
    return InterviewMapper.toDomain(record);
  }

  async findById(id: string): Promise<Interview | null> {
    const record = await this.prisma.interview.findUnique({
      where: { id },
    });
    if (!record) return null;
    return InterviewMapper.toDomain(record);
  }

  async updateStatus(id: string, status: InterviewStatusType): Promise<void> {
    await this.prisma.interview.update({
      where: { id },
      data: { status },
    });
  }

  async createEvaluation(
    evaluation: InterviewEvaluation
  ): Promise<InterviewEvaluation> {
    const raw = evaluation.toJSON();
    const record = await this.prisma.interviewEvaluation.create({
      data: {
        id: raw.id,
        interviewId: raw.interviewId,
        technicalScore: raw.technicalScore,
        communicationScore: raw.communicationScore,
        problemSolvingScore: raw.problemSolvingScore,
        feedback: raw.feedback,
        decision: raw.decision,
      },
    });

    return InterviewMapper.evaluationToDomain(record);
  }

  async findByCandidateId(candidateId: string): Promise<Interview[]> {
    const records = await this.prisma.interview.findMany({
      where: { candidateId },
      orderBy: { scheduledAt: 'asc' },
    });

    return records.map((record) => InterviewMapper.toDomain(record));
  }
  async findByCompanyId(companyId: string): Promise<Interview[]> {
    const records = await this.prisma.interview.findMany({
      where: { companyId },
      orderBy: { scheduledAt: 'asc' },
    });

    return records.map((record) => InterviewMapper.toDomain(record));
  }

  async findScheduledDetailsByCompanyId(params: {
    companyId: string;
    page: number;
    limit: number;
    search?: string;
  }): Promise<
    PaginatedCompanyInterviewResult<ScheduledCompanyInterviewDetails>
  > {
    const { companyId, page, limit, search } = params;
    const skip = (page - 1) * limit;
    const trimmedSearch = search?.trim();

    const where = {
      companyId,
      status: 'SCHEDULED' as const,
      ...(trimmedSearch
        ? {
            OR: [
              { candidate: { name: { contains: trimmedSearch } } },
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
                application: {
                  job: {
                    title: { contains: trimmedSearch },
                  },
                },
              },
            ],
          }
        : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.interview.findMany({
        where,
        orderBy: { scheduledAt: 'asc' },
        skip,
        take: limit,
        select: {
          id: true,
          roomKey: true,
          scheduledAt: true,
          status: true,
          candidate: {
            select: {
              name: true,
              candidateProfile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          application: {
            select: {
              stage: true,
              job: {
                select: {
                  title: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.interview.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async deleteById(id: string) {
    await this.prisma.interview.delete({
      where: { id },
    });
  }

  async findPaginatedByCandidateId(params: {
    candidateId: string;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedCandidateInterviewResult> {
    const { candidateId, page = 1, limit = 10, search = '' } = params;
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Math.min(50, Number(limit) || 10));
    const skip = (safePage - 1) * safeLimit;
    const trimmedSearch = search.trim();

    const where = {
      candidateId,
      ...(trimmedSearch
        ? {
            OR: [
              {
                application: {
                  job: {
                    title: { contains: trimmedSearch },
                  },
                },
              },
              {
                company: {
                  name: { contains: trimmedSearch },
                },
              },
              {
                company: {
                  companyProfile: {
                    is: {
                      companyName: {
                        contains: trimmedSearch,
                      },
                    },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.interview.findMany({
        where,
        orderBy: { scheduledAt: 'asc' },
        skip,
        take: limit,
        select: {
          id: true,
          applicationId: true,
          companyId: true,
          roomKey: true,
          scheduledAt: true,
          status: true,
          application: {
            select: {
              stage: true,
              matchScore: true,
              job: {
                select: {
                  id: true,
                  title: true,
                  jobType: true,
                  salaryMax: true,
                  salaryMin: true,
                },
              },
            },
          },
          company: {
            select: {
              id: true,
              name: true,
              companyProfile: {
                select: {
                  companyName: true,
                  industry: true,
                  location: true,
                  logoUrl: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.interview.count({ where }),
    ]);

    return {
      items,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit) || 1,
    };
  }
}
