import { Router } from 'express';
import { z } from 'zod';
import { PaymentStatus, SubscriptionStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../utils/errors';
import { validateBody, getParam } from '../utils/validate';

export const showroomsRouter = Router();
export const testimonialsRouter = Router();
export const settingsRouter = Router();
export const dashboardRouter = Router();

const showroomSchema = z.object({
  name: z.string().trim().min(2).max(160),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(300),
  pinCode: z.string().trim().min(4).max(15),
  phone: z.string().trim().min(7).max(25),
  whatsapp: z.string().trim().min(7).max(25),
  timings: z.string().trim().min(2).max(120),
  mapEmbedUrl: z.string().trim().url(),
  directionsUrl: z.string().trim().url()
});

showroomsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const showrooms = await prisma.showroom.findMany({ orderBy: { createdAt: 'asc' } });
    res.json({ success: true, count: showrooms.length, data: showrooms });
  })
);

showroomsRouter.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(showroomSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.showroom.create({ data: req.body });
    res.status(201).json({ success: true, data: created });
  })
);

showroomsRouter.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(showroomSchema.partial()),
  asyncHandler(async (req, res) => {
    const updated = await prisma.showroom.update({
      where: { id: getParam(req) },
      data: req.body
    });
    res.json({ success: true, data: updated });
  })
);

showroomsRouter.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.showroom.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Showroom deleted.' });
  })
);

const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  quote: z.string().trim().min(5).max(1000),
  badge: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  avatar: z.string().trim().min(1).max(500)
});

testimonialsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const testimonials = await prisma.testimonial.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, count: testimonials.length, data: testimonials });
  })
);

testimonialsRouter.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(testimonialSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.testimonial.create({ data: req.body });
    res.status(201).json({ success: true, data: created });
  })
);

testimonialsRouter.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(testimonialSchema.partial()),
  asyncHandler(async (req, res) => {
    const updated = await prisma.testimonial.update({
      where: { id: getParam(req) },
      data: req.body
    });
    res.json({ success: true, data: updated });
  })
);

testimonialsRouter.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.testimonial.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Testimonial deleted.' });
  })
);

const updateSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().min(2).max(200).optional(),
  supportEmail: z.string().trim().email().optional(),
  supportPhone: z.string().trim().min(7).max(25).optional(),
  whatsappNumber: z.string().trim().min(7).max(25).optional(),
  gstNumber: z.string().trim().min(5).max(30).optional(),
  bisLicenseNumber: z.string().trim().min(5).max(50).optional(),
  gstPercent: z.coerce.number().min(0).max(30).optional(),
  ibjaAutoSync: z.boolean().optional()
});

settingsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const settings = await prisma.storeSetting.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' }
    });
    res.json({ success: true, data: settings });
  })
);

settingsRouter.put(
  '/',
  authenticate,
  requireAdmin,
  validateBody(updateSettingsSchema),
  asyncHandler(async (req, res) => {
    const updated = await prisma.storeSetting.upsert({
      where: { id: 'default' },
      update: req.body,
      create: { id: 'default', ...req.body }
    });
    res.json({ success: true, data: updated });
  })
);

dashboardRouter.get(
  '/summary',
  authenticate,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const [
      totalProducts,
      inStockProducts,
      activeSubscriptions,
      maturedSubscriptions,
      newEnquiries,
      unreadNotifications,
      successfulPaymentsAgg,
      goldRates
    ] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { inStock: true } }),
      prisma.schemeSubscription.count({ where: { status: SubscriptionStatus.ACTIVE } }),
      prisma.schemeSubscription.count({ where: { status: SubscriptionStatus.MATURED } }),
      prisma.enquiry.count({ where: { status: 'New' } }),
      prisma.notification.count({ where: { read: false } }),
      prisma.paymentTransaction.aggregate({
        where: { status: PaymentStatus.SUCCESS },
        _sum: { amount: true },
        _count: { id: true }
      }),
      prisma.goldRate.findUnique({ where: { id: 'current' } })
    ]);

    res.json({
      success: true,
      data: {
        totalCollections: successfulPaymentsAgg._sum.amount || 0,
        successfulPaymentCount: successfulPaymentsAgg._count.id || 0,
        totalProducts,
        inStockProducts,
        activeSubscriptions,
        maturedSubscriptions,
        newEnquiries,
        unreadNotifications,
        goldRates
      }
    });
  })
);
