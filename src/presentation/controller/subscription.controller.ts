import { inject, injectable } from 'inversify';
import { TYPES } from '../../di/types';
import { ICreateCheckoutSessionUseCase } from '../../application/interface/use-cases/subscription/i-create-checkout-session.use-case';
import { IHandleStripeWebhookUseCase } from '../../application/interface/use-cases/subscription/i-handle-stripe-webhook.use-case';
import { NextFunction, Request, Response } from 'express';
import { StatusCode } from '../../shared/constants/status-code.constant';
import { ResponseHelper } from '../../shared/models/response.model';
import { SubscriptionMessages } from '../../shared/constants/subscription-messages';

@injectable()
export class SubscriptionController {
  constructor(
    @inject(TYPES.ICreateCheckoutSessionUseCase)
    private createCheckoutUC: ICreateCheckoutSessionUseCase,
    @inject(TYPES.IHandleStripeWebhookUseCase)
    private handleStripeWebhookUC: IHandleStripeWebhookUseCase
  ) {}

  createCheckout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // const userId = req.user?.userId;
      // if (!userId) {
      //   return ResponseHelper.error(
      //     res,
      //     StatusCode.UNAUTHORIZED,
      //     SubscriptionMessages.USER_ID_MISSING
      //   );
      // }
      const { userEmail, planCode, userId } = req.body;
      if (!planCode) {
        return ResponseHelper.error(
          res,
          StatusCode.UNAUTHORIZED,
          SubscriptionMessages.PLAN_CODE_MISSING
        );
      }
      const idempotencyKey =
        (req.headers['idempotency-key'] as string) || undefined;

      const data = await this.createCheckoutUC.execute({
        userId,
        userEmail,
        planCode,
        idempotencyKey,
      });

      return ResponseHelper.success(res, StatusCode.CREATED, data);
    } catch (error) {
      next(error);
    }
  };

  handleWebhook = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const signature = req.headers['stripe-signature'] as string;
      if (!signature) {
        return ResponseHelper.error(
          res,
          StatusCode.UNAUTHORIZED,
          SubscriptionMessages.SIGNATURE_MISSING
        );
      }
      const result = await this.handleStripeWebhookUC.execute(
        req.body as Buffer,
        signature
      );
      //   return ResponseHelper.success(res, StatusCode.CREATED);
      return res.status(StatusCode.OK).json(result);
    } catch (error) {
      next(error);
    }
  };
  createTest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      //   return ResponseHelper.success(res, StatusCode.CREATED);
      const { userId, userEmail, planCode } = req.body;
      return res.status(StatusCode.OK).json({ userId, userEmail, planCode });
    } catch (error) {
      next(error);
    }
  };

  //   getCurrentSubscription = async (
  //     req: Request,
  //     res: Response,
  //     next: NextFunction
  //   ) => {
  //     try {
  //       const userId = (req as any).user?.userId;
  //       const sub =
  //         await this.subscriptionRepo.findActiveSubscriptionByUserId(userId);

  //       return ResponseHelper.success(res, StatusCode.OK, {
  //         hasActiveSubscription: Boolean(sub && sub.isEntitled()),
  //         subscription: sub ? sub.toJSON() : null,
  //       });
  //     } catch (error) {
  //       next(error);
  //     }
  //   };
}
