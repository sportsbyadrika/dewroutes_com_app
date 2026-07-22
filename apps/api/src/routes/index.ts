import { Router } from 'express';
import { authRouter } from './auth.js';
import { profileRouter } from './profile.js';

/**
 * Aggregate router mounted at /api. Routes are added per build batch:
 *  - Batch 1: /auth, /profile
 *  - Batch 2: /institutions, /leads
 *  - Batch 3: /public/leads
 *  - Batch 4+: catalog, customers, routes, delivery, billing, reports
 */
export const apiRouter = Router();

apiRouter.get('/', (_req, res) => {
  res.json({ name: 'DewRoute API', version: '0.1.0' });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/profile', profileRouter);
