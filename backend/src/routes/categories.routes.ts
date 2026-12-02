import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  itemCount: z.string().trim().min(1).max(60),
  subtitle: z.string().trim().min(2).max(180),
  image: z.string().trim().min(1).max(500)
});

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.json({ success: true, count: categories.length, data: categories });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const category = await prisma.category.findUnique({ where: { id: getParam(req) } });
    if (!category) throw new AppError(404, 'Category not found.');
    res.json({ success: true, data: category });
  })
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(categorySchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.category.create({ data: req.body });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(categorySchema.partial()),
  asyncHandler(async (req, res) => {
    const updated = await prisma.category.update({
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
    await prisma.category.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Category deleted.' });
  })
);

export default router;
