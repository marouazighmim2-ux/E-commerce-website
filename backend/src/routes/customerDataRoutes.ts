import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { addCartItem, clearCart, getCart, removeCartItem, updateCartItem } from '../controllers/cartController.js';
import { addWishlistItem, clearWishlist, getWishlist, removeWishlistItem } from '../controllers/wishlistController.js';

const router = Router();
router.use(authenticate);

router.get('/cart', getCart);
router.post('/cart/items', addCartItem);
router.patch('/cart/items/:productId', updateCartItem);
router.delete('/cart/items/:productId', removeCartItem);
router.delete('/cart', clearCart);

router.get('/wishlist', getWishlist);
router.post('/wishlist/items/:productId', addWishlistItem);
router.delete('/wishlist/items/:productId', removeWishlistItem);
router.delete('/wishlist', clearWishlist);

export default router;
