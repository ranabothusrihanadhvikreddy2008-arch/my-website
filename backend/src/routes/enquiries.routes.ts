import { Router } from 'express';
import { z } from 'zod';
import { EnquiryStatus, EnquiryType, NotificationType, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const createEnquirySchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(25),
  email: z.string().trim().email().optional().or(z.literal('')),
  productName: z.string().trim().max(160).optional(),
  showroomLocation: z.string().trim().min(2).max(160),
  occasion: z.string().trim().min(2).max(160),
  notes: z.string().trim().max(2000).optional(),
  type: z.nativeEnum(EnquiryType).default(EnquiryType.SHOWROOM_VIEWING),
  customDesignImage: z.string().trim().max(2000000).optional(),
  customCategory: z.string().trim().max(100).optional(),
  customPurity: z.string().trim().max(20).optional(),
  customWeightGrams: z.coerce.number().positive().optional(),
  customGemstones: z.string().trim().max(200).optional(),
  estimatedBudget: z.string().trim().max(80).optional()
});

const updateEnquirySchema = z.object({
  status: z.nativeEnum(EnquiryStatus).optional(),
  notes: z.string().trim().max(2000).optional(),
  showroomLocation: z.string().trim().min(2).max(160).optional()
});

router.get(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const type = typeof req.query.type === 'string' ? req.query.type : undefined;

    const where: Prisma.EnquiryWhereInput = {};
    if (status && Object.values(EnquiryStatus).includes(status as EnquiryStatus)) {
      where.status = status as EnquiryStatus;
    }
    if (type && Object.values(EnquiryType).includes(type as EnquiryType)) {
      where.type = type as EnquiryType;
    }

    const enquiries = await prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, count: enquiries.length, data: enquiries });
  })
);

router.get(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const enquiry = await prisma.enquiry.findUnique({ where: { id: getParam(req) } });
    if (!enquiry) throw new AppError(404, 'Enquiry not found.');
    res.json({ success: true, data: enquiry });
  })
);

router.post(
  '/',
  validateBody(createEnquirySchema),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const dateStr = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata'
    })}`;

    const result = await prisma.$transaction(async (tx) => {
      const enquiry = await tx.enquiry.create({
        data: {
          ...req.body,
          email: req.body.email || null,
          date: dateStr,
          status: EnquiryStatus.New
        }
      });

      await tx.notification.create({
        data: {
          title: 'New Priority Enquiry',
          message: `${enquiry.customerName} requested consultation for ${enquiry.productName || 'Custom Bridal Jewellery'}`,
          time: 'Just now',
          type: NotificationType.enquiry,
          read: false,
          actionUrl: '/admin/enquiries'
        }
      });

      return enquiry;
    });

    res.status(201).json({ success: true, data: result });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(updateEnquirySchema),
  asyncHandler(async (req, res) => {
    const updated = await prisma.enquiry.update({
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
    await prisma.enquiry.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Enquiry deleted.' });
  })
);

export default router;
