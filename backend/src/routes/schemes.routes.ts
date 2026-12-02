import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const schemePlanSchema = z.object({
  name: z.string().trim().min(3).max(160),
  code: z.string().trim().min(3).max(40),
  durationMonths: z.coerce.number().int().positive(),
  bonusMonths: z.coerce.number().int().min(0).default(1),
  minMonthlyAmount: z.coerce.number().int().positive(),
  maxMonthlyAmount: z.coerce.number().int().positive(),
  description: z.string().trim().min(5).max(2000),
  makingChargesWaivedPercent: z.coerce.number().min(0).max(100),
  features: z.array(z.string().trim().min(1)).min(1)
});

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const plans = await prisma.schemePlan.findMany({ orderBy: { createdAt: 'asc' } });
    res.json({ success: true, count: plans.length, data: plans });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const plan = await prisma.schemePlan.findUnique({ where: { id: getParam(req) } });
    if (!plan) throw new AppError(404, 'Scheme plan not found.');
    res.json({ success: true, data: plan });
  })
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(schemePlanSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.schemePlan.create({ data: req.body });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(schemePlanSchema.partial()),
  asyncHandler(async (req, res) => {
    const updated = await prisma.schemePlan.update({
      where: { id: getParam(req) },
      data: req.body
    });
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.schemePlan.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Scheme plan deleted.' });
  })
);

export default router;
