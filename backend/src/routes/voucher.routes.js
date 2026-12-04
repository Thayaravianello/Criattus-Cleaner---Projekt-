import { Router } from 'express';
import { validateVoucher, redeemVoucher, createVoucher, listVouchers } from '../controllers/voucher.controller.js';

const router = Router();

// Public routes
router.post('/validate', validateVoucher);
router.post('/redeem', redeemVoucher);

// Internal/Admin routes (In real world, these could be gated by authMiddleware)
router.post('/create', createVoucher);
router.get('/', listVouchers);

export default router;
