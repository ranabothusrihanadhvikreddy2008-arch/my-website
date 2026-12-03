import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { serializeProduct, toPurityEnum } from '../utils/mappers';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const purityValues = ['22K', '24K', '18K'] as const;

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(100),
  grossWeight: z.coerce.number().positive(),
  netGoldWeight: z.coerce.number().positive(),
  purity: z.enum(purityValues).default('22K'),
  hallmark: z.string().trim().min(2).max(40).default('BIS 916'),
  makingChargePercent: z.coerce.number().min(0).max(50),
  badge: z.string().trim().max(60).optional(),
  craftsmanship: z.string().trim().min(2).max(100),
  occasion: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(2000),
  images: z.array(z.string().trim().min(1)).min(1),
  inStock: z.boolean().default(true),
  featured: z.boolean().default(false),
  stones: z.string().trim().max(200).optional(),
  customizable: z.boolean().default(true)
});

const updateProductSchema = createProductSchema.partial();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const purity = typeof req.query.purity === 'string' ? req.query.purity : undefined;
    const featured = typeof req.query.featured === 'string' ? req.query.featured : undefined;
    const inStock = typeof req.query.inStock === 'string' ? req.query.inStock : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;

    const where: Prisma.ProductWhereInput = {};
    if (category && category !== 'All') where.category = category;
    if (purity && (purityValues as readonly string[]).includes(purity)) {
      where.purity = toPurityEnum(purity as (typeof purityValues)[number]);
    }
    if (featured === 'true') where.featured = true;
    if (featured === 'false') where.featured = false;
    if (inStock === 'true') where.inStock = true;
    if (inStock === 'false') where.inStock = false;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { craftsmanship: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [products, rates] = await Promise.all([
      prisma.product.findMany({ where, orderBy: { createdAt: 'desc' } }),
      prisma.goldRate.findUnique({ where: { id: 'current' } })
    ]);

    const activeRates = rates || { gold22k: 11614, gold24k: 12707 };

    res.json({
      success: true,
      count: products.length,
      data: products.map((p) => serializeProduct(p, activeRates))
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const [product, rates] = await Promise.all([
      prisma.product.findUnique({ where: { id: getParam(req) } }),
      prisma.goldRate.findUnique({ where: { id: 'current' } })
    ]);

    if (!product) {
      throw new AppError(404, 'Product not found.');
    }

    const activeRates = rates || { gold22k: 11614, gold24k: 12707 };
    res.json({
      success: true,
      data: serializeProduct(product, activeRates)
    });
  })
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(createProductSchema),
  asyncHandler(async (req, res) => {
    const { purity, ...rest } = req.body;
    const created = await prisma.product.create({
      data: {
        ...rest,
        purity: toPurityEnum(purity)
      }
    });

    const rates = await prisma.goldRate.findUnique({ where: { id: 'current' } });
    res.status(201).json({
      success: true,
      data: serializeProduct(created, rates || { gold22k: 11614, gold24k: 12707 })
    });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(updateProductSchema),
  asyncHandler(async (req, res) => {
    const { purity, ...rest } = req.body;
    const updated = await prisma.product.update({
      where: { id: getParam(req) },
      data: {
        ...rest,
        ...(purity ? { purity: toPurityEnum(purity) } : {})
      }
    });

    const rates = await prisma.goldRate.findUnique({ where: { id: 'current' } });
    res.json({
      success: true,
      data: serializeProduct(updated, rates || { gold22k: 11614, gold24k: 12707 })
    });
  })
);

router.patch(
  '/:id/toggle-featured',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = getParam(req);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'Product not found.');

    const updated = await prisma.product.update({
      where: { id },
      data: { featured: !existing.featured }
    });

    res.json({ success: true, data: serializeProduct(updated) });
  })
);

router.patch(
  '/:id/toggle-stock',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = getParam(req);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'Product not found.');

    const updated = await prisma.product.update({
      where: { id },
      data: { inStock: !existing.inStock }
    });

    res.json({ success: true, data: serializeProduct(updated) });
  })
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.product.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Product deleted.' });
  })
);

export default router;
