import { NextFunction, Request, Response, Router } from 'express';
import { SubscriptionController } from '../controller/subscription.controller';
import { IAuthMiddleware } from '../middleware/auth.middleware';

export function SubscriptionRoutes(
  SubscriptionController: SubscriptionController,
  authMiddleWare: IAuthMiddleware
) {
  const router = Router();

  router.post(
    '/webhooks/stripe',
    (req: Request, res: Response, next: NextFunction) => {
      SubscriptionController.handleWebhook(req, res, next);
    }
  );

  router.post(
    '/checkout',
    (req: Request, res: Response, next: NextFunction) => {
      SubscriptionController.createTest(req, res, next);
    }
  );

  return router;
}
