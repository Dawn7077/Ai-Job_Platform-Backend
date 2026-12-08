import { inject, injectable } from 'inversify';
import { TYPES } from '../../di/types';
import { ICreateCheckoutSessionUseCase } from '../../application/interface/use-cases/subscription/i-create-checkout-session.use-case';
import { IHandleStripeWebhookUseCase } from '../../application/interface/use-cases/subscription/i-handle-stripe-webhook.use-case';
import { NextFunction, Request, Response } from 'express';
import { StatusCode } from '../../shared/constants/status-code.constant';
import { ResponseHelper } from '../../shared/models/response.model';
import { SubscriptionMessages } from '../../shared/constants/subscription-messages';
import { ICreateSubscriptionPlanUseCase } from '../../application/interface/use-cases/subscription/i-create-subscription-plan.use-case';
import { ICancelSubscriptionUseCase } from '../../application/interface/use-cases/subscription/i-cancel-subscription.use-case';
import { CreateSubscriptionPlanSchema } from '../../application/dtos/subscription/create-subscription-plan.dto';
import { IListSubscriptionPlansUseCase } from '../../application/interface/use-cases/subscription/i-list-subscription-plans.use-case';
import { IGetCurrentSubscriptionUseCase } from '../../application/interface/use-cases/subscription/i-get-current-subscription.use-case';
import { CancelSubscriptionSchema } from '../../application/dtos/subscription/cancel-subscription.dto';
import { CreateCheckoutSessionSchema } from '../../application/dtos/subscription/create-checkout-session.dto';

@injectable()
export class SubscriptionController {
  constructor(
    @inject(TYPES.ICreateCheckoutSessionUseCase)
    private createCheckoutUC: ICreateCheckoutSessionUseCase,
    @inject(TYPES.IHandleStripeWebhookUseCase)
    private handleStripeWebhookUC: IHandleStripeWebhookUseCase,
    @inject(TYPES.ICreateSubscriptionPlanUseCase)
    private createSubsPlanUC: ICreateSubscriptionPlanUseCase,
    @inject(TYPES.IListSubscriptionPlansUseCase)
    private listSubscPlansUC: IListSubscriptionPlansUseCase,
    @inject(TYPES.IGetCurrentSubscriptionUseCase)
    private getCurrentSubscriptionUC: IGetCurrentSubscriptionUseCase,
    @inject(TYPES.ICancelSubscriptionUseCase)
    private cancelSubscriptionUC: ICancelSubscriptionUseCase
  ) {}

  createCheckout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('createCheckout hit>>', req.user);
      const userId = req.user?.userId;
      const idempotencyKey =
        (req.headers['idempotency-key'] as string)?.trim() || undefined;

      const dto = CreateCheckoutSessionSchema.safeParse({
        userId,
        userEmail: req.body?.userEmail,
        planCode: req.body?.planCode,
        idempotencyKey,
      });
      if (!dto.success) {
        const errMessage = dto.error.issues.map((er) => er.message).join(', ');
        console.log('errMessage', errMessage);
        return ResponseHelper.error(res, StatusCode.BAD_REQUEST, errMessage);
      }

      const data = await this.createCheckoutUC.execute(dto.data);

      return ResponseHelper.success(res, StatusCode.CREATED, data);
    } catch (error) {
      next(error);
    }
  };

  handleWebhook = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('webhook stripe hit');
      console.log(
        'isBuffer:',
        Buffer.isBuffer(req.body),
        'typeof:',
        typeof req.body
      );
      const signature = req.headers['stripe-signature'] as string;
      if (!signature) {
        return ResponseHelper.error(
          res,
          StatusCode.BAD_REQUEST,
          SubscriptionMessages.SIGNATURE_MISSING
        );
      }
      const result = await this.handleStripeWebhookUC.execute(
        req.body as Buffer,
        signature
      );
      //   return ResponseHelper.success(res, StatusCode.CREATED);
      console.log(result);
      return res.status(StatusCode.OK).json(result);
    } catch (error) {
      next(error);
    }
  };

  createPLan = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log('createPLan hit', req.body);
      const dto = CreateSubscriptionPlanSchema.safeParse(req.body);
      if (!dto.success) {
        return ResponseHelper.error(
          res,
          StatusCode.BAD_REQUEST,
          SubscriptionMessages.INVALID_QUERY
        );
      }

      const plan = await this.createSubsPlanUC.execute(dto.data);

      return ResponseHelper.success(res, StatusCode.CREATED, plan);
    } catch (error) {
      next(error);
    }
  };
  listPLans = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const plans = await this.listSubscPlansUC.execute();
      return ResponseHelper.success(res, StatusCode.OK, plans);
    } catch (error) {
      next(error);
    }
  };
  getCurrentSubscription = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return ResponseHelper.error(
          res,
          StatusCode.UNAUTHORIZED,
          SubscriptionMessages.USER_ID_MISSING
        );
      }
      console.log('currentsub was hit');

      const result = await this.getCurrentSubscriptionUC.execute(userId);
      return ResponseHelper.success(res, StatusCode.OK, result);
    } catch (error) {
      next(error);
    }
  };
  cancelSubscription = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.userId;
      const { cancelImmediately } = req.body || {};
      const dto = CancelSubscriptionSchema.safeParse({
        userId,
        cancelImmediately,
      });
      if (!dto.success) {
        return ResponseHelper.error(
          res,
          StatusCode.BAD_REQUEST,
          SubscriptionMessages.INVALID_QUERY
        );
      }

      const cancelledSub = await this.cancelSubscriptionUC.execute(dto.data);

      return ResponseHelper.success(res, StatusCode.OK, {
        message: 'Subscription cancelled successfully',
        subscription: cancelledSub,
      });
    } catch (error) {
      next(error);
    }
  };

  createTest = (req: Request, res: Response, next: NextFunction) => {
    try {
      //   return ResponseHelper.success(res, StatusCode.CREATED);
      const { userId, userEmail, planCode } = req.body;
      return res.status(StatusCode.OK).json({ userId, userEmail, planCode });
    } catch (error) {
      next(error);
    }
  };
}
