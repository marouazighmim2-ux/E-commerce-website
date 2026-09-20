import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { createRepairReview, getPublicServiceReviews, getRepairReview } from '../controllers/serviceReviewController.js';

const router = Router();

router.get('/services/reviews', getPublicServiceReviews);
router.post('/repairs/:repairId/review', authenticate, createRepairReview);
router.get('/repairs/:repairId/review', authenticate, getRepairReview);

export default router;
