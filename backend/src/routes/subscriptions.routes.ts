import { Router } from 'express';
import { z } from 'zod';
import {
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  SubscriptionStatus,
  UserRole
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const createSubscriptionSchema = z.object({
  userId: z.string().trim().optional(),
  userName: z.string().trim().min(2).max(120),
  userPhone: z.string().trim().min(7).max(25),
  planId: z.string().trim().min(1),
  monthlyAmount: z.coerce.number().int().positive(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.UPI),
  nomineeName: z.string().trim().min(2).max(120),
  nomineeRelation: z.string().trim().min(2).max(60),
  collectInitialInstallment: z.boolean().default(true)
});

const updateSubscriptionSchema = z.object({
  monthlyAmount: z.coerce.number().int().positive().optional(),
  nextDueDate: z.string().trim().min(1).optional(),
  maturityDate: z.string().trim().min(1).optional(),
  status: z.nativeEnum(SubscriptionStatus).optional(),
  nomineeName: z.string().trim().min(2).max(120).optional(),
  nomineeRelation: z.string().trim().min(2).max(60).optional()
});

const randomDigits = (min: number, max: number) =>
  Math.floor(min + Math.random() * (max - min + 1));

router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const isAdmin = req.user!.role === UserRole.admin;

    const subscriptions = await prisma.schemeSubscription.findMany({
      where: {
        ...(isAdmin ? {} : { userId: req.user!.userId }),
        ...(status && Object.values(SubscriptionStatus).includes(status as SubscriptionStatus)
          ? { status: status as SubscriptionStatus }
          : {})
      },
      include: { plan: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, count: subscriptions.length, data: subscriptions });
  })
);

router.get(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const sub = await prisma.schemeSubscription.findUnique({
      where: { id: getParam(req) },
      include: { plan: true, payments: { orderBy: { createdAt: 'desc' } } }
    });
    if (!sub) throw new AppError(404, 'Subscription not found.');

    if (req.user!.role !== UserRole.admin && sub.userId !== req.user!.userId) {
      throw new AppError(403, 'You do not have access to this subscription.');
    }

    res.json({ success: true, data: sub });
  })
);

router.post(
  '/',
  authenticate,
  validateBody(createSubscriptionSchema),
  asyncHandler(async (req, res) => {
    const {
      userId,
      userName,
      userPhone,
      planId,
      monthlyAmount,
      paymentMethod,
      nomineeName,
      nomineeRelation,
      collectInitialInstallment
    } = req.body;

    const plan = await prisma.schemePlan.findUnique({ where: { id: planId } });
    if (!plan) throw new AppError(404, 'Selected scheme plan was not found.');

    if (monthlyAmount < plan.minMonthlyAmount || monthlyAmount > plan.maxMonthlyAmount) {
      throw new AppError(
        400,
        `Monthly amount must be between ₹${plan.minMonthlyAmount.toLocaleString('en-IN')} and ₹${plan.maxMonthlyAmount.toLocaleString('en-IN')}.`
      );
    }

    const resolvedUserId =
      req.user!.role === UserRole.admin && userId ? userId : req.user!.userId;

    const now = new Date();
    const startDate = now.toISOString().split('T')[0];
    const nextDue = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const maturity = new Date(
      now.getFullYear(),
      now.getMonth() + plan.durationMonths + plan.bonusMonths,
      now.getDate()
    )
      .toISOString()
      .split('T')[0];

    const subscriptionNumber = `SSY-${now.getFullYear()}-${randomDigits(1000, 9999)}`;

    const result = await prisma.$transaction(async (tx) => {
      const subscription = await tx.schemeSubscription.create({
        data: {
          subscriptionNumber,
          userId: resolvedUserId,
          userName,
          userPhone,
          planId: plan.id,
          planName: plan.name,
          monthlyAmount,
          tenureMonths: plan.durationMonths,
          installmentsPaid: collectInitialInstallment ? 1 : 0,
          totalPaid: collectInitialInstallment ? monthlyAmount : 0,
          bonusAmount: monthlyAmount * plan.bonusMonths,
          startDate,
          nextDueDate: nextDue,
          maturityDate: maturity,
          status: SubscriptionStatus.ACTIVE,
          nomineeName,
          nomineeRelation
        }
      });

      let initialPayment = null;
      if (collectInitialInstallment) {
        initialPayment = await tx.paymentTransaction.create({
          data: {
            receiptNumber: `RCPT-${now.getFullYear()}-${randomDigits(10000, 99999)}`,
            subscriptionId: subscription.id,
            subscriptionNumber: subscription.subscriptionNumber,
            customerName: userName,
            customerPhone: userPhone,
            amount: monthlyAmount,
            installmentNumber: 1,
            paymentMethod,
            date: startDate,
            time: now.toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Asia/Kolkata'
            }),
            status: PaymentStatus.SUCCESS,
            transactionRef: `${paymentMethod.toUpperCase()}/RZP/${Date.now().toString().slice(-8)}`
          }
        });
      }

      await tx.notification.create({
        data: {
          title: 'New Scheme Enrolled',
          message: `${userName} enrolled in ${plan.name} (₹${monthlyAmount.toLocaleString('en-IN')}/mo)`,
          time: 'Just now',
          type: NotificationType.scheme,
          read: false,
          actionUrl: '/admin/members'
        }
      });

      return { subscription, initialPayment };
    });

    res.status(201).json({
      success: true,
      data: result.subscription,
      initialPayment: result.initialPayment
    });
  })
);

router.patch(
  '/:id',
  authenticate,
  requireAdmin,
  validateBody(updateSubscriptionSchema),
  asyncHandler(async (req, res) => {
    const updated = await prisma.schemeSubscription.update({
      where: { id: getParam(req) },
      data: req.body
    });
    res.json({ success: true, data: updated });
  })
);

router.post(
  '/:id/redeem',
  authenticate,
  asyncHandler(async (req, res) => {
    const sub = await prisma.schemeSubscription.findUnique({ where: { id: getParam(req) } });
    if (!sub) throw new AppError(404, 'Subscription not found.');

    if (req.user!.role !== UserRole.admin && sub.userId !== req.user!.userId) {
      throw new AppError(403, 'You do not have permission to redeem this subscription.');
    }

    if (sub.status !== SubscriptionStatus.MATURED) {
      throw new AppError(400, 'Only MATURED subscriptions can be redeemed.');
    }

    const updated = await prisma.schemeSubscription.update({
      where: { id: sub.id },
      data: {
        status: SubscriptionStatus.REDEEMED,
        nextDueDate: 'Redeemed at Showroom'
      }
    });

    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.schemeSubscription.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Subscription deleted.' });
  })
);

export default router;
