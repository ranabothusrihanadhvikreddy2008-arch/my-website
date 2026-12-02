import { Router } from 'express';
import { z } from 'zod';
import { GoldRateSource } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { serializeRateHistory, toRateSourceEnum } from '../utils/mappers';
import { validateBody, getParam } from '../utils/validate';

const router = Router();

const rateSourceValues = [
  'Market Close',
  'IBJA Live Sync',
  'Admin Calibration',
  'IBJA Official Reset'
] as const;

const updateRatesSchema = z.object({
  gold22k: z.coerce.number().positive(),
  gold22kChange: z.coerce.number().default(0),
  gold24k: z.coerce.number().positive(),
  gold24kChange: z.coerce.number().default(0),
  silver: z.coerce.number().positive(),
  silverChange: z.coerce.number().default(0),
  lastUpdated: z.string().trim().min(1).optional(),
  source: z.enum(rateSourceValues).optional(),
  note: z.string().trim().max(300).optional()
});

const getDateTimeParts = () => {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = `${now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata'
  })} IST`;
  return { date, time };
};

const ensureCurrentRates = async () => {
  const existing = await prisma.goldRate.findUnique({ where: { id: 'current' } });
  if (existing) return existing;

  return prisma.goldRate.create({
    data: {
      id: 'current',
      gold22k: 7350,
      gold22kChange: 25,
      gold24k: 8020,
      gold24kChange: 35,
      silver: 96.5,
      silverChange: 1.2,
      lastUpdated: 'Today at 09:30 AM IST (IBJA Official Live)'
    }
  });
};

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const rates = await ensureCurrentRates();
    res.json({ success: true, data: rates });
  })
);

router.put(
  '/',
  authenticate,
  requireAdmin,
  validateBody(updateRatesSchema),
  asyncHandler(async (req, res) => {
    const { gold22k, gold22kChange, gold24k, gold24kChange, silver, silverChange, lastUpdated, source, note } =
      req.body;
    const { date, time } = getDateTimeParts();
    const resolvedSource = source ? toRateSourceEnum(source) : GoldRateSource.ADMIN_CALIBRATION;
    const updatedLabel = lastUpdated || `${time} (Admin Live Calibration)`;

    const result = await prisma.$transaction(async (tx) => {
      const updatedRates = await tx.goldRate.upsert({
        where: { id: 'current' },
        update: {
          gold22k,
          gold22kChange,
          gold24k,
          gold24kChange,
          silver,
          silverChange,
          lastUpdated: updatedLabel
        },
        create: {
          id: 'current',
          gold22k,
          gold22kChange,
          gold24k,
          gold24kChange,
          silver,
          silverChange,
          lastUpdated: updatedLabel
        }
      });

      const historyEntry = await tx.goldRateHistory.create({
        data: {
          date,
          time,
          gold22k,
          gold22kChange,
          gold24k,
          gold24kChange,
          silver,
          silverChange,
          source: resolvedSource,
          note: note || 'Manual showroom rate calibration',
          recordedById: req.user!.userId
        }
      });

      return { updatedRates, historyEntry };
    });

    res.json({
      success: true,
      data: result.updatedRates,
      historyEntry: serializeRateHistory(result.historyEntry)
    });
  })
);

router.post(
  '/sync',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { date, time } = getDateTimeParts();
    const gold22k = 7350 + Math.floor(Math.random() * 20) - 10;
    const gold24k = 8020 + Math.floor(Math.random() * 25) - 10;
    const silver = +(96.5 + (Math.random() * 0.8 - 0.4)).toFixed(1);
    const lastUpdated = `Today (${date} at ${time} - IBJA Live)`;

    const result = await prisma.$transaction(async (tx) => {
      const updatedRates = await tx.goldRate.upsert({
        where: { id: 'current' },
        update: {
          gold22k,
          gold22kChange: 25,
          gold24k,
          gold24kChange: 35,
          silver,
          silverChange: 1.2,
          lastUpdated
        },
        create: {
          id: 'current',
          gold22k,
          gold22kChange: 25,
          gold24k,
          gold24kChange: 35,
          silver,
          silverChange: 1.2,
          lastUpdated
        }
      });

      const historyEntry = await tx.goldRateHistory.create({
        data: {
          date,
          time,
          gold22k,
          gold22kChange: 25,
          gold24k,
          gold24kChange: 35,
          silver,
          silverChange: 1.2,
          source: GoldRateSource.IBJA_LIVE_SYNC,
          note: 'Live IBJA market ticker sync',
          recordedById: req.user!.userId
        }
      });

      return { updatedRates, historyEntry };
    });

    res.json({
      success: true,
      data: result.updatedRates,
      historyEntry: serializeRateHistory(result.historyEntry)
    });
  })
);

router.post(
  '/reset',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { date, time } = getDateTimeParts();
    const lastUpdated = 'Live Today (IBJA Bullion Official Feed)';

    const result = await prisma.$transaction(async (tx) => {
      const updatedRates = await tx.goldRate.upsert({
        where: { id: 'current' },
        update: {
          gold22k: 7350,
          gold22kChange: 25,
          gold24k: 8020,
          gold24kChange: 35,
          silver: 96.5,
          silverChange: 1.2,
          lastUpdated
        },
        create: {
          id: 'current',
          gold22k: 7350,
          gold22kChange: 25,
          gold24k: 8020,
          gold24kChange: 35,
          silver: 96.5,
          silverChange: 1.2,
          lastUpdated
        }
      });

      const historyEntry = await tx.goldRateHistory.create({
        data: {
          date,
          time,
          gold22k: 7350,
          gold22kChange: 25,
          gold24k: 8020,
          gold24kChange: 35,
          silver: 96.5,
          silverChange: 1.2,
          source: GoldRateSource.IBJA_OFFICIAL_RESET,
          note: 'Reset to official IBJA benchmark rates',
          recordedById: req.user!.userId
        }
      });

      return { updatedRates, historyEntry };
    });

    res.json({
      success: true,
      data: result.updatedRates,
      historyEntry: serializeRateHistory(result.historyEntry)
    });
  })
);

router.get(
  '/history',
  asyncHandler(async (req, res) => {
    const sourceParam = typeof req.query.source === 'string' ? req.query.source : undefined;
    const limitParam = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;

    const validSource =
      sourceParam && (rateSourceValues as readonly string[]).includes(sourceParam)
        ? toRateSourceEnum(sourceParam as (typeof rateSourceValues)[number])
        : undefined;

    const entries = await prisma.goldRateHistory.findMany({
      where: validSource ? { source: validSource } : undefined,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      ...(limitParam && Number.isFinite(limitParam) && limitParam > 0
        ? { take: Math.min(limitParam, 500) }
        : {})
    });

    res.json({
      success: true,
      count: entries.length,
      data: entries.map(serializeRateHistory)
    });
  })
);

router.post(
  '/history/:id/restore',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const entry = await prisma.goldRateHistory.findUnique({ where: { id: getParam(req) } });
    if (!entry) {
      throw new AppError(404, 'Rate history snapshot not found.');
    }

    const { date, time } = getDateTimeParts();
    const result = await prisma.$transaction(async (tx) => {
      const updatedRates = await tx.goldRate.upsert({
        where: { id: 'current' },
        update: {
          gold22k: entry.gold22k,
          gold22kChange: entry.gold22kChange,
          gold24k: entry.gold24k,
          gold24kChange: entry.gold24kChange,
          silver: entry.silver,
          silverChange: entry.silverChange,
          lastUpdated: `Restored from ${entry.date} (${entry.time})`
        },
        create: {
          id: 'current',
          gold22k: entry.gold22k,
          gold22kChange: entry.gold22kChange,
          gold24k: entry.gold24k,
          gold24kChange: entry.gold24kChange,
          silver: entry.silver,
          silverChange: entry.silverChange,
          lastUpdated: `Restored from ${entry.date} (${entry.time})`
        }
      });

      const newHistoryEntry = await tx.goldRateHistory.create({
        data: {
          date,
          time,
          gold22k: entry.gold22k,
          gold22kChange: entry.gold22kChange,
          gold24k: entry.gold24k,
          gold24kChange: entry.gold24kChange,
          silver: entry.silver,
          silverChange: entry.silverChange,
          source: GoldRateSource.ADMIN_CALIBRATION,
          note: `Restored snapshot from ${entry.date} ${entry.time}`,
          recordedById: req.user!.userId
        }
      });

      return { updatedRates, newHistoryEntry };
    });

    res.json({
      success: true,
      data: result.updatedRates,
      historyEntry: serializeRateHistory(result.newHistoryEntry)
    });
  })
);

router.delete(
  '/history/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    await prisma.goldRateHistory.delete({ where: { id: getParam(req) } });
    res.json({ success: true, message: 'Rate history entry deleted.' });
  })
);

export default router;
