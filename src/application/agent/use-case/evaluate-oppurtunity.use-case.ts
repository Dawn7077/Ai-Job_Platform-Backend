import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { IJobRepository } from '../../../domain/repositories/i-job.repository';
import { ICandidateProfileRepository } from '../../../domain/repositories/i-candidate-profile.repository';
import { IGetResumeTextUseCase } from '../interfaces/i-get-resume-text.use-case';
import { GatewayModels } from '../../../infrastructure/ai/gateway.models';
import { AppError } from '../../../shared/utils/app-errors.util';
import { StatusCode } from '../../../shared/constants/status-code.constant';
import { logger } from '../../../shared/utils/loggers.util';
import { calculateCandidateJobMatchScore } from '../../../shared/utils/company-job-matching-util';
import {
  EvaluateJobOpportunityDTO,
  IEvaluateJobOpportunityUseCase,
} from '../interfaces/i-evaluate-job-opportunity.use-case';
import { ICompanyReviewRepository } from '../../../domain/repositories/i-company-review-repository';
import { ICompanyProfileRepo } from '../../../domain/repositories/i-company-profile.repository';

@injectable()
export class EvaluateJobOpportunityUseCase implements IEvaluateJobOpportunityUseCase {
  constructor(
    @inject(TYPES.IJobRepo) private jobRepo: IJobRepository,
    @inject(TYPES.ICandidateProfileRepo)
    private candidateProfileRepo: ICandidateProfileRepository,
    @inject(TYPES.ICompanyProfileRepo)
    private companyProfileRepo: ICompanyProfileRepo,
    @inject(TYPES.ICompanyReviewRepository)
    private companyReviewRepo: ICompanyReviewRepository,
    @inject(TYPES.IGetResumeTextUseCase)
    private getResumeTextUseCase: IGetResumeTextUseCase,
    @inject(TYPES.GatewayModel) private aiService: GatewayModels
  ) {}

  async execute(dto: EvaluateJobOpportunityDTO) {
    // 1. Fetch Job
    const job = await this.jobRepo.findById(dto.jobId);
    if (!job) {
      throw new AppError(
        'Job not found',
        StatusCode.NOT_FOUND,
        'JOB_NOT_FOUND'
      );
    }

    // 2. Fetch Candidate Profile
    const candidateProfile = await this.candidateProfileRepo.findByUserId(
      dto.candidateId
    );
    if (!candidateProfile) {
      throw new AppError(
        'Profile not found',
        StatusCode.NOT_FOUND,
        'PROFILE_NOT_FOUND'
      );
    }

    // 3. Extract Resume Text
    let resumeText = 'No resume text available.';
    try {
      resumeText = await this.getResumeTextUseCase.execute(dto.candidateId);
    } catch (_error) {
      logger.warn(
        { candidateId: dto.candidateId },
        'Could not extract resume text for mentor evaluation.'
      );
    }

    // 4. Calculate Match Score
    const matchScore = calculateCandidateJobMatchScore(candidateProfile, job);

    // 5. Fetch Company/Candidate Reviews for context
    const companyProfile = await this.companyProfileRepo.findbyUserId(
      job.companyId
    );
    if (companyProfile) console.log('found comapny profile ');
    else console.log('no profile for:', job.companyId);
    const reviews = await this.companyReviewRepo.findByCompanyId(job.companyId);
    if (reviews) console.log('found comapny reviews ', reviews);
    const reviewText = reviews
      .map((r: any) => r.comment)
      .slice(0, 5)
      .join(' | ');

    // 6. AI Prompt from Candidate Perspective
    const aiModel = this.aiService.fallbackModel;
    const prompt = `
      You are an expert AI Career Mentor. A job seeker is asking if a specific job opportunity and company are a good fit for them. 
      Analyze the job details, candidate's profile, resume, and company reviews to provide actionable advice.

      -- JOB DATA --
      Title: ${job.title}
      Description: ${job.description}
      Required Skills: ${job.skills}

      -- CANDIDATE PROFILE & RESUME --
      Name: ${candidateProfile.firstName} ${candidateProfile.lastName}
      Skills: ${JSON.stringify(candidateProfile.skills)}
      Resume Extract: ${resumeText}

      -- COMPANY REVIEWS & WORK CULTURE FEEDBACK --
      ${reviewText || 'No specific reviews available for this company yet.'}

      -- SYSTEM MATCH SCORE --
      Match Score: ${matchScore}%

      Return ONLY a JSON object strictly matching this format (no markdown formatting fences or extra prose):
      {
        "isGoodOpportunity": true/false,
        "matchScore": ${matchScore},
        "verdictSummary": "Short verdict on whether they should apply or accept.",
        "pros": ["reasons why this is a great fit"],
        "cons": ["potential red flags from reviews or skill gaps"],
        "advice": "Actionable advice on how to tailor their resume or prepare for this role."
      }
    `;

    const aiResponse = await aiModel.invoke(prompt);

    try {
      const cleanedContent = String(aiResponse.content || aiResponse)
        .replace(/```json|```/g, '')
        .trim();
      return JSON.parse(cleanedContent);
    } catch (_error) {
      return {
        isGoodOpportunity: true,
        matchScore,
        verdictSummary:
          'Match evaluated successfully, but failed to parse JSON summary.',
        advice: 'Review the job description manually against your resume.',
      };
    }
  }
}
