import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import repairRoutes from './routes/repairRoutes.js';
import serviceReviewRoutes from './routes/serviceReviewRoutes.js';
import customerDataRoutes from './routes/customerDataRoutes.js';

dotenv.config();

const app = express();
const configuredFrontendOrigin = process.env.FRONTEND_ORIGIN?.trim();
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) {
    const isLocalhostOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(configuredFrontendOrigin ?? '');

    if (!configuredFrontendOrigin || isLocalhostOrigin) {
        throw new Error('FRONTEND_ORIGIN must be configured to the production frontend origin. Localhost fallback is disabled in production.');
    }
}

const frontendOrigin = configuredFrontendOrigin || 'http://localhost:5173';

app.use(cors({
    origin: frontendOrigin,
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
    res.json({
        success: true,
        message: 'NoryFix API is running',
    });
});

app.use('/api/auth', authRoutes);
app.use('/api', productRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api', serviceReviewRoutes);
app.use('/api', customerDataRoutes);
app.use('/api/repairs', repairRoutes);
app.use('/api', orderRoutes);
app.use('/api/admin', adminRoutes);

export default app;
