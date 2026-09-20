import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { cancelCustomerOrder, createOrder, getOrderByNumber, getOrders } from '../controllers/orderController.js';

const router = Router();

router.use(authenticate);
router.post('/orders', createOrder);
router.get('/orders', getOrders);
router.patch('/orders/:orderNumber/cancel', cancelCustomerOrder);
router.get('/orders/:orderNumber', getOrderByNumber);

export default router;
