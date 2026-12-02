import { Router } from 'express';
import { z } from 'zod';
import { NotificationType } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../utils/errors';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const createNotificationSchema = z.object({
  title: z.string().trim().min(2).max(120),
  message: z.string().trim().min(2).max(500),
  time: z.string().trim().optional(),
  type: z.nativeEnum(NotificationType).default(NotificationType.system),
  actionUrl: z.string().trim().max(200).optional()
});

router.get(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' }
    });
    const unreadCount = notifications.filter((n) => !n.read).length;
    res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications
    });
  })
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  validateBody(createNotificationSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.notification.create({
      data: {
        ...req.body,
        time: req.body.time || 'Just now',
        read: false
      }
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/read-all',
  authenticate,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const result = await prisma.notification.updateMany({
      where: { read: false },
      data: { read: true }
    });
    res.json({ success: true, updatedCount: result.count });
  })
);

router.patch(
  '/:id/read',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const updated = await prisma.notification.update({
      where: { id: getParam(req) },
      data: { read: true }
    });
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.notification.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Notification deleted.' });
  })
);

export default router;
