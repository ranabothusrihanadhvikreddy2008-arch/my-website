import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, requireAdmin, signAccessToken } from '../middleware/auth';
import { AppError, asyncHandler } from '../utils/errors';
import { sanitizeUser } from '../utils/mappers';
import { validateBody } from '../utils/validate';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  phone: z.string().trim().min(7, 'Valid phone number is required').max(25),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  panNumber: z.string().trim().max(20).optional(),
  aadhaarNumber: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional()
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or phone number is required'),
  password: z.string().min(1, 'Password is required'),
  expectedRole: z.nativeEnum(UserRole).optional()
});

const checkIdentifierSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or phone number is required'),
  expectedRole: z.nativeEnum(UserRole).optional()
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(7).max(25).optional(),
  panNumber: z.string().trim().max(20).nullable().optional(),
  aadhaarNumber: z.string().trim().max(30).nullable().optional(),
  address: z.string().trim().max(300).nullable().optional()
});

const findUserByIdentifier = async (identifier: string) => {
  const normalized = identifier.trim().toLowerCase();
  const digits = normalized.replace(/[^0-9]/g, '');

  const byEmail = await prisma.user.findUnique({ where: { email: normalized } });
  if (byEmail) return byEmail;

  if (digits.length >= 10) {
    const users = await prisma.user.findMany();
    return users.find((u) => u.phone.replace(/[^0-9]/g, '').endsWith(digits)) || null;
  }

  return null;
};

router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, phone, password, panNumber, aadhaarNumber, address } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: UserRole.customer,
        panNumber,
        aadhaarNumber,
        address
      }
    });

    const token = signAccessToken({
      userId: created.id,
      email: created.email,
      role: created.role
    });

    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(created)
    });
  })
);

router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { identifier, password, expectedRole } = req.body;

    const user = await findUserByIdentifier(identifier);
    if (!user) {
      throw new AppError(401, 'Invalid credentials: account not found.');
    }

    if (expectedRole && user.role !== expectedRole) {
      throw new AppError(
        403,
        `Role mismatch: this account is registered as ${user.role}, not ${expectedRole}.`
      );
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      throw new AppError(401, 'Invalid credentials: incorrect password.');
    }

    const token = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    res.json({
      success: true,
      token,
      user: sanitizeUser(user)
    });
  })
);

router.post(
  '/check-identifier',
  validateBody(checkIdentifierSchema),
  asyncHandler(async (req, res) => {
    const { identifier, expectedRole } = req.body;
    const user = await findUserByIdentifier(identifier);

    if (!user) {
      return res.json({
        success: true,
        exists: false,
        message: `Account "${identifier}" was not found in registered records.`
      });
    }

    if (expectedRole && user.role !== expectedRole) {
      return res.json({
        success: true,
        exists: true,
        roleMismatch: true,
        role: user.role,
        message: `Account exists as ${user.role}, not ${expectedRole}.`
      });
    }

    return res.json({
      success: true,
      exists: true,
      roleMismatch: false,
      user: sanitizeUser(user),
      message: `Verified account for ${user.name}.`
    });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) {
      throw new AppError(404, 'Authenticated user not found.');
    }

    res.json({
      success: true,
      user: sanitizeUser(user)
    });
  })
);

router.patch(
  '/me',
  authenticate,
  validateBody(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const updated = await prisma.user.update({
      where: { id: req.user!.userId },
      data: req.body
    });

    res.json({
      success: true,
      user: sanitizeUser(updated)
    });
  })
);

router.get(
  '/users',
  authenticate,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({
      success: true,
      data: users.map(sanitizeUser)
    });
  })
);

export default router;
