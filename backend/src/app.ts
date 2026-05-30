import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';
import path from 'path';
import config from '@config/index';
import { errorHandler } from '@middleware/errorHandler';
import { generalRateLimiter } from '@middleware/rateLimiter';
import authRoutes from '@modules/auth/routes';
import userRoutes from '@modules/users/routes';
import projectRoutes from '@modules/projects/routes';
import taskRoutes from '@modules/tasks/routes';
import reportRoutes from '@modules/reports/routes';
import noteRoutes from '@modules/notes/routes';
import knowledgeBaseRoutes from '@modules/knowledgebase/routes';
import notificationRoutes from '@modules/notifications/routes';
import analyticsRoutes from '@modules/analytics/routes';
import workflowRoutes from '@modules/workflows/routes';
import sprintRoutes from '@modules/sprints/routes';
import attachmentRoutes from '@modules/attachments/routes';
import webhookRoutes from '@modules/webhooks/routes';
import { NotFoundError } from '@utils/errors';
import logger from '@utils/logger';

const app = express();

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(hpp());

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || config.cors.allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining'],
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

if (config.env !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (message: string) => logger.info(message.trim()) },
  }));
}

app.use(generalRateLimiter);

app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'CompanyOS API is running',
    environment: config.env,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/notes', noteRoutes);
app.use('/api/v1/knowledge-base', knowledgeBaseRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/workflows', workflowRoutes);
app.use('/api/v1/sprints', sprintRoutes);
app.use('/api/v1/attachments', attachmentRoutes);
app.use('/api/v1/webhooks', webhookRoutes);

app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError('API endpoint not found'));
});

app.use(errorHandler);

export default app;
