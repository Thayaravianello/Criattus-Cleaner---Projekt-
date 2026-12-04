import { Router } from 'express';
import { getDashboardStats, listCustomers, createCustomer, updateCustomer } from '../controllers/admin.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// Dashboard Summary Stats (Protected by authMiddleware)
// To ease initial local testing, developers can toggle authMiddleware on/off
router.get('/dashboard', authMiddleware, getDashboardStats);

// Customer Management (Protected by authMiddleware)
router.get('/customers', authMiddleware, listCustomers);
router.post('/customers', authMiddleware, createCustomer);
router.put('/customers/:id', authMiddleware, updateCustomer);

export default router;
