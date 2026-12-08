export const TYPES = {
  // Database & External Services
  PrismaClient: Symbol.for('PrismaClient'),
  MongoClient: Symbol.for('MongoClient'),
  RedisClient: Symbol.for('RedisClient'),
  S3Client: Symbol.for('S3Client'),

  // configs
  JwtSecret: Symbol.for('JwtSecret'),
  RateLimiterMiddleware: Symbol.for('RateLimiterMiddleware'),
  MockInterviewSocketGateway: Symbol.for('MockInterviewSocketGateway'),

  // Repositories
  IUserRepository: Symbol.for('IUserRepository'),
  ICandidateProfileRepo: Symbol.for('ICandidateProfileRepo'),
  ICompanyProfileRepo: Symbol.for('ICompanyProfileRepo'),
  IApplicationRepo: Symbol.for('IApplicationRepo'),
  IInterviewRepo: Symbol.for('IInterviewRepo'),
  IJobRepo: Symbol.for('IJobRepo'),
  IMockInterviewRepo: Symbol.for('IMockInterviewRepo'),
  IChatSessionRepository: Symbol.for('IChatSessionRepository'),
  ICompanyReviewRepository: Symbol.for('ICompanyReviewRepository'),
  ICandidateReviewRepository: Symbol.for('ICandidateReviewRepository'),
  ISubscriptionRepository: Symbol.for('ISubscriptionRepository'),

  // Services & Tools
  IHashService: Symbol.for('IHashService'),
  ITokenService: Symbol.for('ITokenService'),
  IRefreshToken: Symbol.for('IRefreshToken'),
  IRedisService: Symbol.for('IRedisService'),
  IEmailService: Symbol.for('IEmailService'),
  IGoogleAuthService: Symbol.for('IGoogleAuthService'),

  //Subscription UseCases
  IHandleStripeWebhookUseCase: Symbol.for('IHandleStripeWebhookUseCase'),
  ICreateCheckoutSessionUseCase: Symbol.for('ICreateCheckoutSessionUseCase'),
  IGetCurrentSubscriptionUseCase: Symbol.for('IGetCurrentSubscriptionUseCase'),
  IPaymentGatewayService: Symbol.for('IPaymentGatewayService'),
  ICreateSubscriptionPlanUseCase: Symbol.for('ICreateSubscriptionPlanUseCase'),
  ICancelSubscriptionUseCase: Symbol.for('ICancelSubscriptionUseCase'),
  IListSubscriptionPlansUseCase: Symbol.for('IListSubscriptionPlansUseCase'),

  // AI & Storage services
  GatewayModel: Symbol.for('GatewayModel'),
  EmbeddingsModel: Symbol.for('EmbeddingsModel'),
  IVectorSearchService: Symbol.for('IVectorSearchService'),
  IR2StorageService: Symbol.for('IR2StorageService'),
  IResumeParserService: Symbol.for('IResumeParserService'),
  IMentorAgent: Symbol.for('IMentorAgent'),
  IGetThreadMessagesUseCase: Symbol.for('IGetThreadMessagesUseCase'),
  IntentClassifier: Symbol.for('IntentClassifier'),
  ICompanyAnalystAgent: Symbol.for('ICompanyAnalystAgent'),

  //Auth Use Cases
  IRegisterUseCase: Symbol.for('IRegisterUseCase'),
  ILoginUseCase: Symbol.for('ILoginUseCase'),
  ISignupOTPUseCase: Symbol.for('ISignupOTPUseCase'),
  IGoogleLoginUseCase: Symbol.for('IGoogleLoginUseCase'),
  IForgotPasswordUseCase: Symbol.for('IForgotPasswordUseCase'),
  IResetPasswordUseCase: Symbol.for('IResetPasswordUseCase'),
  IReapplyVerificationUseCase: Symbol.for('IReapplyVerificationUseCase'),
  IGetMeUseCase: Symbol.for('IGetMeUseCase'),

  //Candidate Use Cases
  IGetActiveJobsUseCase: Symbol.for('IGetActiveJobsUseCase'),
  IGetActiveJobById: Symbol.for('IGetActiveJobById'),
  IApplyJobUseCase: Symbol.for('IApplyJobUseCase'),

  IGetAllApplicationsUseCase: Symbol.for('IGetAllApplicationsUseCase'),
  IGetCandidateApplicationUC: Symbol.for('IGetCandidateApplicationUC'),

  IGetProfileCanidateUseCase: 'IGetProfileCanidateUseCase',
  ISaveCandidateProfile: Symbol.for('ISaveCandidateProfile'),

  IEvaluateJobOpportunityUseCase: Symbol.for('IEvaluateJobOpportunityUseCase'),
  IGetCandidateInterviewUC: Symbol.for('IGetCandidateInterviewUC'),
  IGetAllCompanyListUseCase: Symbol.for('IGetAllCompanyListUseCase'),
  IGetCompanyProfileForCandidateUseCase: Symbol.for(
    'IGetCompanyProfileForCandidateUseCase'
  ),

  // mock interview
  IStartMockInterviewUseCase: Symbol.for('IStartMockInterviewUseCase'),
  ISubmitMockInterviewMessageUseCase: Symbol.for(
    'ISubmitMockInterviewMessageUseCase'
  ),
  ICompleteMockInterviewUseCase: Symbol.for('ICompleteMockInterviewUseCase'),
  IGetAllMockInterviewSessionsUseCase: Symbol.for(
    'IGetAllMockInterviewSessionsUseCase'
  ),

  //resume usecase
  IGetUploadResumeUrlUseCase: Symbol.for('IGetUploadResumeUrlUseCase'),
  IProcessResumeUseCase: Symbol.for('IProcessResumeUseCase'),
  IGetResumeUrlUseCase: Symbol.for('IGetResumeUrlUseCase'),
  IGetResumeTextUseCase: Symbol.for('IGetResumeTextUseCase'),
  // ai chat
  IMentorChatUseCase: Symbol.for('IMentorChatUseCase'),
  ICompanyAnalystChatUseCase: Symbol.for('ICompanyAnalystChatUseCase'),
  IGetCandidateChatSessionsUseCase: Symbol.for(
    'IGetCandidateChatSessionsUseCase'
  ),
  IJobMatchAiAnalysisUseCase: Symbol.for('IJobMatchAiAnalysisUseCase'),
  ISubmitCompanyReviewUsecase: Symbol.for('ISubmitCompanyReviewUsecase'),
  IGetCandidateReviewsUseCase: Symbol.for('IGetCandidateReviewsUseCase'),

  IGetCompanyJobsAgentUseCase: Symbol.for('IGetCompanyJobsAgentUseCase'),
  IGetApplicationsByJobIdAnalystUseCase: Symbol.for(
    'IGetApplicationsByJobIdAnalystUseCase'
  ),

  // Company Use Cases
  ICreateJob: Symbol.for('ICreateJob'),
  IUpdateJobUseCase: Symbol.for('IUpdateJobUseCase'),
  IDeleteJobUseCase: Symbol.for('IDeleteJobUseCase'),
  IGetJobsUseCase: Symbol.for('IGetJobsUseCase'),
  IGetJobsTypeUseCase: Symbol.for('IGetJobsTypeUseCase'),
  IUpdateApplicationStageUseCase: Symbol.for('IUpdateApplicationStageUseCase'),
  IGetAllApplications_Company: Symbol.for('IGetAllApplications_Company'),
  IGetApplication_Company: Symbol.for('IGetApplication_Company'),
  IGetApplicationByJobIdUC: Symbol.for('IGetApplicationByJobIdUC'),
  IScheduleInterviewUC: Symbol.for('IScheduleInterviewUC'),
  IGetInterviewByRoomKeyUC: Symbol.for('IGetInterviewByRoomKeyUC'),
  ISubmitInterviewEvaluationUC: Symbol.for('ISubmitInterviewEvaluation'),
  IGetCompanyInterviewUC: Symbol.for('IGetCompanyInterviewUC'),
  ISaveProfileCompanyUC: Symbol.for('ISaveProfileCompanyUC'),
  IGetProfileCompanyUC: Symbol.for('IGetProfileCompanyUC'),
  IGetAllCandidatesUseCase: Symbol.for('IGetAllCandidatesUseCase'),
  IGetCandidateDetailsUseCase: Symbol.for('IGetCandidateDetailsUseCase'),
  IRankApplicantsUseCase: Symbol.for('IRankApplicantsUseCase'),
  IAnalyzeCandidateResumeUseCase: Symbol.for('IAnalyzeCandidateResumeUseCase'),
  ISubmitCandidateReviewUseCase: Symbol.for('ISubmitCandidateReviewUseCase'),
  IGetCompanyReviewsUseCase: Symbol.for('IGetCompanyReviewsUseCase'),
  IDeleteCompanyInterviewUC: Symbol.for('IDeleteCompanyInterviewUC'),

  // Admin Use Case
  IGetPendingUsersUseCase: Symbol.for('IGetPendingUsersUseCase'),
  IVerifyCompanyUseCase: Symbol.for('IVerifyCompanyUseCase'),
  IGetUsersUseCase: Symbol.for('IGetUsersUseCase'),
  IUpdateUserStatusUC: Symbol.for('IUpdateUserStatusUC'),
  IUpdateUserRoleUC: Symbol.for('IUpdateUserRoleUC'),
  IDeleteUserUseCase: Symbol.for('IDeleteUserUseCase'),

  // Controllers
  AuthController: Symbol.for('AuthController'),
  CandidateController: Symbol.for('CandidateController'),
  CompanyController: Symbol.for('CompanyController'),
  AdminController: Symbol.for('AdminController'),
  ApplicationController: Symbol.for('ApplicationController'),
  SubscriptionController: Symbol.for('SubscriptionController'),

  //ai tools
  BatchScreenWorkFlowTool: Symbol.for('BatchScreenWorkFlowTool'),
};
