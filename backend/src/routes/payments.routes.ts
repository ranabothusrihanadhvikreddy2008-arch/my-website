import { Router } from 'express';
import { z } from 'zod';
import {
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  SubscriptionStatus,
  UserRole
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const createPaymentSchema = z.object({
  subscriptionId: z.string().trim().optional(),
  subscriptionNumber: z.string().trim().optional(),
  customerName: z.string().trim().min(2).max(120).optional(),
  customerPhone: z.string().trim().min(7).max(25).optional(),
  amount: z.coerce.number().int().positive(),
  installmentNumber: z.coerce.number().int().positive().optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.UPI),
  date: z.string().trim().optional(),
  time: z.string().trim().optional(),
  status: z.nativeEnum(PaymentStatus).default(PaymentStatus.SUCCESS),
  transactionRef: z.string().trim().max(120).optional()
});

const updatePaymentSchema = z.object({
  status: z.nativeEnum(PaymentStatus).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  transactionRef: z.string().trim().max(120).optional(),
  amount: z.coerce.number().int().positive().optional()
});

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const isAdmin = req.user!.role === UserRole.admin;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const method = typeof req.query.method === 'string' ? req.query.method : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;

    const where: Prisma.PaymentTransactionWhereInput = {};
    if (!isAdmin) {
      where.subscription = { userId: req.user!.userId };
    }
    if (status && Object.values(PaymentStatus).includes(status as PaymentStatus)) {
      where.status = status as PaymentStatus;
    }
    if (method && Object.values(PaymentMethod).includes(method as PaymentMethod)) {
      where.paymentMethod = method as PaymentMethod;
    }
    if (search) {
      where.OR = [
        { receiptNumber: { contains: search, mode: 'insensitive' } },
        { subscriptionNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { transactionRef: { contains: search, mode: 'insensitive' } }
      ];
    }

    const payments = await prisma.paymentTransaction.findMany({
      where,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }]
    });

    res.json({ success: true, count: payments.length, data: payments });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const payment = await prisma.paymentTransaction.findUnique({
      where: { id: getParam(req) },
      include: { subscription: true }
    });
    if (!payment) throw new AppError(404, 'Payment transaction not found.');

    if (req.user!.role !== UserRole.admin && payment.subscription?.userId !== req.user!.userId) {
      throw new AppError(403, 'You do not have access to this payment receipt.');
    }

    res.json({ success: true, data: payment });
  })
);

router.post(
  '/',
  authenticate,
  validateBody(createPaymentSchema),
  asyncHandler(async (req, res) => {
    const {
      subscriptionId,
      subscriptionNumber,
      customerName,
      customerPhone,
      amount,
      installmentNumber,
      paymentMethod,
      date,
      time,
      status,
      transactionRef
    } = req.body;

    const isAdmin = req.user!.role === UserRole.admin;

    const targetSub = subscriptionId
      ? await prisma.schemeSubscription.findUnique({ where: { id: subscriptionId } })
      : subscriptionNumber
        ? await prisma.schemeSubscription.findUnique({ where: { subscriptionNumber } })
        : null;

    if (!isAdmin) {
      if (!targetSub) {
        throw new AppError(400, 'A valid subscriptionId or subscriptionNumber is required.');
      }
      if (targetSub.userId !== req.user!.userId) {
        throw new AppError(403, 'You can only pay installments on your own subscriptions.');
      }
    }

    if (!targetSub && (!customerName || !customerPhone)) {
      throw new AppError(400, 'customerName and customerPhone are required for standalone payments.');
    }

    const now = new Date();
    const resolvedDate = date || now.toISOString().split('T')[0];
    const resolvedTime =
      time ||
      now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata'
      });

    const resolvedStatus = isAdmin ? status : PaymentStatus.SUCCESS;
    const resolvedInstNum = installmentNumber || (targetSub ? targetSub.installmentsPaid + 1 : 1);
    const resolvedSubNumber =
      subscriptionNumber || targetSub?.subscriptionNumber || `SSY-${now.getFullYear()}-WALKIN`;
    const resolvedName = customerName || targetSub!.userName;
    const resolvedPhone = customerPhone || targetSub!.userPhone;
    const resolvedRef =
      transactionRef || `${paymentMethod.toUpperCase()}/TXN/${Date.now().toString().slice(-8)}`;
    const receiptNumber = `RCPT-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.paymentTransaction.create({
        data: {
          receiptNumber,
          subscriptionId: targetSub?.id ?? null,
          subscriptionNumber: resolvedSubNumber,
          customerName: resolvedName,
          customerPhone: resolvedPhone,
          amount,
          installmentNumber: resolvedInstNum,
          paymentMethod,
          date: resolvedDate,
          time: resolvedTime,
          status: resolvedStatus,
          transactionRef: resolvedRef
        }
      });

      let updatedSubscription = null;
      if (targetSub && resolvedStatus === PaymentStatus.SUCCESS) {
        const newPaidCount = targetSub.installmentsPaid + 1;
        const isMatured = newPaidCount >= targetSub.tenureMonths;
        const nextDue = isMatured
          ? 'Matured – Eligible for 12th Month Bonus'
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        updatedSubscription = await tx.schemeSubscription.update({
          where: { id: targetSub.id },
          data: {
            installmentsPaid: newPaidCount,
            totalPaid: targetSub.totalPaid + amount,
            status: isMatured ? SubscriptionStatus.MATURED : SubscriptionStatus.ACTIVE,
            nextDueDate: nextDue
          }
        });
      }

      await tx.notification.create({
        data: {
          title: 'Payment Received',
          message: `${resolvedName} paid ₹${amount.toLocaleString('en-IN')} for instalment ${resolvedInstNum} via ${paymentMethod}`,
          time: 'Just now',
          type: NotificationType.payment,
          read: false,
          actionUrl: '/admin/payments'
        }
      });

      return { payment, updatedSubscription };
    });

    res.status(201).json({
      success: true,
      data: result.payment,
      subscription: result.updatedSubscription
    });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(updatePaymentSchema),
  asyncHandler(async (req, res) => {
    const updated = await prisma.paymentTransaction.update({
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
    await prisma.paymentTransaction.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Payment transaction deleted.' });
  })
);

export default router;
