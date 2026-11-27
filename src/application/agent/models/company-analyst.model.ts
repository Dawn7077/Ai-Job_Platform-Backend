import { inject, injectable } from 'inversify';
import { TYPES } from '../../../di/types';
import { MongoDBSaver } from '@langchain/langgraph-checkpoint-mongodb';
import { GatewayModels } from '../../../infrastructure/ai/gateway.models';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { MongoClient } from 'mongodb';
import { ICompanyAnalystAgent } from '../interfaces/i-analyst-agent.interface';
import { BatchScreenWorkFlowTool } from '../tools/company/batch-screening.tool';
import { IGetCompanyJobsAgentUseCase } from '../interfaces/i-get-company-jobs-agent.use-case';
import { IGetApplicationsByJobIdAnalystUseCase } from '../interfaces/i-get-applications-by-job-id-analyst.use-case';
import { IRankApplicantsUseCase } from '../../interface/use-cases/company/i-rank-applicants.use-case';
import { IAnalyzeCandidateResumeUseCase } from '../interfaces/i-analyze-candidate-resume.use-case';
import { createGetCompanyJobsTool } from '../tools/company/get-company-jobs-tools';
import { createGetApplicationsByJobIdTool } from '../tools/company/get-job-applications.tool';
import { createAnalyzeCandidateTool } from '../tools/analyze-candidate-resume.tool';
import { createRankApplicantsTool } from '../tools/company/rank-applicants.tools';

@injectable()
export class CompanyAnalystAgent implements ICompanyAnalystAgent {
  private agentInstance;
  private checkpointer: MongoDBSaver;

  constructor(
    @inject(TYPES.GatewayModel) aiGateway: GatewayModels,
    @inject(TYPES.MongoClient) private mongoClient: MongoClient,
    @inject(TYPES.IGetCompanyJobsAgentUseCase)
    private getCompanyJobsUC: IGetCompanyJobsAgentUseCase,
    @inject(TYPES.IGetApplicationsByJobIdAnalystUseCase)
    getApplicationByJobIdUC: IGetApplicationsByJobIdAnalystUseCase,
    @inject(TYPES.IRankApplicantsUseCase)
    private rankApplicantsUseCase: IRankApplicantsUseCase,
    @inject(TYPES.IAnalyzeCandidateResumeUseCase)
    private analyzeCandidateResumeUC: IAnalyzeCandidateResumeUseCase,
    @inject(TYPES.BatchScreenWorkFlowTool) //should i TYPES add it first this workflow tool class
    private batchScreenWorkFlowTool: BatchScreenWorkFlowTool
  ) {
    const getJobsTool = createGetCompanyJobsTool(getCompanyJobsUC);
    const getApplicationsTool = createGetApplicationsByJobIdTool(
      getApplicationByJobIdUC
    );
    const analyseCandidateResumeTool = createAnalyzeCandidateTool(
      analyzeCandidateResumeUC
    );
    const rankApplicationsTool = createRankApplicantsTool(
      rankApplicantsUseCase
    );
    const workflow = batchScreenWorkFlowTool.createWorkflow();
    const batchTool = batchScreenWorkFlowTool.createTool(workflow);

    const tools = [
      getJobsTool,
      getApplicationsTool,
      analyseCandidateResumeTool,
      rankApplicationsTool,
      batchTool,
    ];
    console.log(
      'REGISTERED ANALYST TOOLS:',
      tools.map((tool) => tool.name)
    );
    this.checkpointer = new MongoDBSaver({
      client: mongoClient as any,
      dbName: 'ai_job_platform',
    });

    this.agentInstance = createReactAgent({
      llm: aiGateway.fallbackModel,
      tools: tools,
      checkpointSaver: this.checkpointer,
      prompt: `You are a Recruiter Hiring Analyst AI assistant.
      - When asked about posted jobs, call get_company_jobs first.
      - When asked to list, find, or check applications for a job, call get_applications_by_jobId (not batch_screen_applicants).
      - When asked to rank candidates by profile match, call rank_applicants.
      - Only call analyze_candidate_resume or batch_screen_applicants when the user explicitly asks to screen, evaluate, or analyze candidate resumes.`,
    });
  }

  async run(
    message: string,
    companyId?: string,
    threadId: string = 'default-session'
  ) {
    return await this.agentInstance.invoke(
      { messages: [{ role: 'user', content: message }] },
      {
        configurable: {
          thread_id: threadId,
          companyId: companyId,
        },
      }
    );
  }

  async getThreadMessages(threadId: string) {
    try {
      const tuple = await this.checkpointer.getTuple({
        configurable: { thread_id: threadId },
      });

      if (!tuple || !tuple.checkpoint) {
        return [];
      }

      const channelValues = tuple.checkpoint.channel_values as any;
      return channelValues?.messages || [];
    } catch (error) {
      console.log(`Error fetching messages for thread ${threadId}:`, error);
      return [];
    }
  }
}
