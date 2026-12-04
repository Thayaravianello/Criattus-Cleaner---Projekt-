import { Router } from 'express';
import { handleBookingRequest } from '../controllers/booking.controller.js';

const router = Router();

// POST /api/booking - Post a new cleaning registration or booking
router.post('/', handleBookingRequest);

export default router;
