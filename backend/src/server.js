import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorMiddleware } from './middleware/error.middleware.js';
import { corsOptions } from './middleware/cors.middleware.js';

// Load environment variables
dotenv.config();

// Import Routes
import contactRoutes from './routes/contact.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import quoteRoutes from './routes/quote.routes.js';
import voucherRoutes from './routes/voucher.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Register API Routes
app.use('/api/contact', contactRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/quote', quoteRoutes);
app.use('/api/vouchers', voucherRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler Middleware
app.use(errorMiddleware);

// Listen
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] running on port ${PORT}`);
  console.log(`[Server] accepted FRONTEND_URL matches: ${process.env.FRONTEND_URL || 'all (fallback: *)'}`);
});
