import { Router } from 'express';
import { createContactMessage } from '../controllers/messageController.js';
import { contactRateLimit } from '../middleware/publicRateLimit.js';

const router = Router();

router.post('/', contactRateLimit, createContactMessage);

export default router;
