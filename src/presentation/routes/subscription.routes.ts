import express, { NextFunction, Request, Response, Router } from 'express';
import { SubscriptionController } from '../controller/subscription.controller';
import { IAuthMiddleware } from '../middleware/auth.middleware';
import { ITokenService } from '../../application/interface/services/i-token.service';

export function SubscriptionRoutes(
  SubscriptionController: SubscriptionController,
  authMiddleWare: IAuthMiddleware,
  tokenService: ITokenService
) {
  const router = Router();

  router.get('/plans', (req: Request, res: Response, next: NextFunction) => {
    SubscriptionController.listPLans(req, res, next);
  });

  router.post(
    '/plans/create',
    // authMiddleWare,
    (req: Request, res: Response, next: NextFunction) => {
      SubscriptionController.createPLan(req, res, next);
    }
  );

  router.post(
    '/checkout',
    authMiddleWare(tokenService),
    (req: Request, res: Response, next: NextFunction) => {
      SubscriptionController.createCheckout(req, res, next);
    }
  );

  router.post(
    '/webhook',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response, next: NextFunction) => {
      SubscriptionController.handleWebhook(req, res, next);
    }
  );

  router.get(
    '/me',
    authMiddleWare(tokenService),
    (req: Request, res: Response, next: NextFunction) => {
      SubscriptionController.getCurrentSubscription(req, res, next);
    }
  );

  router.post(
    '/cancel',
    authMiddleWare(tokenService),
    (req: Request, res: Response, next: NextFunction) => {
      SubscriptionController.cancelSubscription(req, res, next);
    }
  );

  return router;
}
