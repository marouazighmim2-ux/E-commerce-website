import { Router } from 'express';
import { login, logout, me, register, updateProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { loginRateLimit, registrationRateLimit } from '../middleware/publicRateLimit.js';

const router = Router();

router.post('/register', registrationRateLimit, register);
router.post('/login', loginRateLimit, login);
router.post('/logout', logout);
router.get('/me', authenticate, me);
router.patch('/profile', authenticate, updateProfile);

export default router;
