import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { getAdminOrderById, getAdminOrders, updateAdminOrderStatus } from '../controllers/orderController.js';
import { adjustAdminProductStock, getAdminInventory, getAdminInventoryMovements } from '../controllers/inventoryController.js';
import { getAdminCustomerById, getAdminCustomers } from '../controllers/customerController.js';
import { getAdminRepairById, getAdminRepairs, updateAdminRepairStatus } from '../controllers/repairController.js';
import { getAdminMessageById, getAdminMessages } from '../controllers/messageController.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrderById);
router.patch('/orders/:id/status', updateAdminOrderStatus);
router.get('/inventory', getAdminInventory);
router.get('/inventory/movements', getAdminInventoryMovements);
router.patch('/inventory/:productId/stock', adjustAdminProductStock);

router.get('/repairs', getAdminRepairs);
router.get('/repairs/:id', getAdminRepairById);
router.patch('/repairs/:id/status', updateAdminRepairStatus);

router.get('/customers', getAdminCustomers);
router.get('/customers/:id', getAdminCustomerById);

router.get('/products', (_req, res) => {
  res.json({ success: true, data: [] });
});

router.get('/messages', getAdminMessages);
router.get('/messages/:id', getAdminMessageById);

export default router;
