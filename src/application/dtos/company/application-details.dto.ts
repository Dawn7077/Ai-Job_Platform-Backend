import { ApplicationStage } from '@prisma/client';
import { z } from 'zod';

export const ApplicationDetailsParamSchema = z.object({
  jobId: z.string().min(1, 'Job Id is required'),
  id: z.string().min(1, 'Id is required'),
});

export type ApplicationDetailsParamDTO = z.infer<
  typeof ApplicationDetailsParamSchema
>;

export interface ApplicationCandidateProfileDetails {
  firstName: string;
  lastName: string;
  phone: string | null;
  webSiteUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  skills: string[] | null;
  experience: unknown;
  education: unknown;
  resumeKey: string | null;
  internalTechScoreAvg: number;
  internalCommScoreAvg: number;
  internalCultureScoreAvg: number;
}

export interface ApplicationDetailsResult {
  id: string;
  jobId: string;
  candidateId: string;
  stage: ApplicationStage;
  resumeKey: string | null;
  matchScore: number | null;
  createdAt: Date;
  updatedAt: Date;
  job: {
    id: string;
    companyId: string;
    title: string;
    jobType: string;
    salaryMin: number;
    salaryMax: number;
    experienceMin: number | null;
    experienceMax: number | null;
    status: string;
  };
  candidate: {
    id: string;
    name: string;
    email: string;
    candidateProfile: ApplicationCandidateProfileDetails | null;
  };
}
