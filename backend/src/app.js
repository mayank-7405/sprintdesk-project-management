import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { getDashboard } from './controllers/dashboardController.js';
import { getTeam } from './controllers/teamController.js';
import { protect } from './middleware/authMiddleware.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import bugRoutes from './routes/bugRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

/** Builds the Express app without listening or connecting, so tests can import it. */
export function createApp({ clientOrigin, logRequests = false }) {
  const app = express();

  // Behind a hosting proxy, this lets the rate limiter see the real client address.
  if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: clientOrigin.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '100kb' }));
  if (logRequests) app.use(morgan('dev'));

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', protect, projectRoutes);
  app.use('/api/tasks', protect, taskRoutes);
  app.use('/api/bugs', protect, bugRoutes);
  app.get('/api/team', protect, getTeam);
  app.get('/api/dashboard', protect, getDashboard);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
