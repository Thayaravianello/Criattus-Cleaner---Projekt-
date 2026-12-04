import { Router } from 'express';
import { handleQuoteRequest } from '../controllers/quote.controller.js';

const router = Router();

// POST /api/quote - Initiate a pricing estimation request
router.post('/', handleQuoteRequest);

export default router;
