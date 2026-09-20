import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  getCategories,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';

const router = Router();

router.get('/categories', getCategories);
router.get('/products', getProducts);
router.get('/products/:id', getProductById);

router.post('/admin/products', authenticate, requireAdmin, createProduct);
router.patch('/admin/products/:id', authenticate, requireAdmin, updateProduct);
router.delete('/admin/products/:id', authenticate, requireAdmin, deleteProduct);

export default router;
