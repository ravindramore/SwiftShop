import { Router, Application } from 'express';
import authController from '../controllers/authController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Public routes
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/verify-token', authController.verifyToken.bind(authController));

// Protected routes (require authentication)
router.get('/profile', authMiddleware, authController.getProfile.bind(authController));
router.put('/profile', authMiddleware, authController.updateProfile.bind(authController));
router.put('/change-password', authMiddleware, authController.changePassword.bind(authController));

export function setAuthRoutes(app: Application): void {
    app.use('/api/auth', router);
}

export default setAuthRoutes;
