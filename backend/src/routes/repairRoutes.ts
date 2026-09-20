import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { repairTrackingRateLimit } from '../middleware/repairTrackingRateLimit.js';
import { createRepair, getMyRepairByNumber, getMyRepairs, trackRepair } from '../controllers/repairController.js';

const router = Router();

router.get('/track', repairTrackingRateLimit, trackRepair);
router.post('/', authenticate, createRepair);
router.get('/', authenticate, getMyRepairs);
router.get('/:repairNumber', authenticate, getMyRepairByNumber);

export default router;
