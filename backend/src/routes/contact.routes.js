import { Router } from 'express';
import { handleContactRequest } from '../controllers/contact.controller.js';

const router = Router();

// POST /api/contact - Create a contact submission
router.post('/', handleContactRequest);

export default router;
