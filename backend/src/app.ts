import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import goldRatesRoutes from './routes/goldRates.routes';
import productsRoutes from './routes/products.routes';
import categoriesRoutes from './routes/categories.routes';
import schemesRoutes from './routes/schemes.routes';
import subscriptionsRoutes from './routes/subscriptions.routes';
import paymentsRoutes from './routes/payments.routes';
import enquiriesRoutes from './routes/enquiries.routes';
import notificationsRoutes from './routes/notifications.routes';
import {
  dashboardRouter,
  settingsRouter,
  showroomsRouter,
  testimonialsRouter
} from './routes/storefront.routes';

export const createApp = () => {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());

  const allowAllOrigins = env.corsOrigins.includes('*');
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowAllOrigins || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'Sri Ganesh Jewellery API',
      version: '1.0.0',
      health: '/health'
    });
  });

  app.get('/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return res.status(200).json({
        status: 'ok',
        service: 'sri-ganesh-jewellery-api',
        database: 'connected',
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      return res.status(503).json({
        status: 'error',
        service: 'sri-ganesh-jewellery-api',
        database: 'disconnected',
        message: error instanceof Error ? error.message : 'Database connection failed',
        timestamp: new Date().toISOString()
      });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/gold-rates', goldRatesRoutes);
  app.use('/api/products', productsRoutes);
  app.use('/api/categories', categoriesRoutes);
  app.use('/api/schemes', schemesRoutes);
  app.use('/api/subscriptions', subscriptionsRoutes);
  app.use('/api/payments', paymentsRoutes);
  app.use('/api/enquiries', enquiriesRoutes);
  app.use('/api/notifications', notificationsRoutes);
  app.use('/api/showrooms', showroomsRouter);
  app.use('/api/testimonials', testimonialsRouter);
  app.use('/api/settings', settingsRouter);
  app.use('/api/dashboard', dashboardRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
