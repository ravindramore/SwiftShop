import { Request, Response } from 'express';
import authService from '../services/authService';

export class AuthController {
    async register(req: Request, res: Response): Promise<void> {
        try {
            const { email, password, firstName, lastName, phone, adminCode } = req.body;

            // Validation
            if (!email || !password || !firstName || !lastName) {
                res.status(400).json({
                    success: false,
                    message: 'Email, password, first name, and last name are required',
                });
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid email format',
                });
                return;
            }

            // Password validation
            if (password.length < 6) {
                res.status(400).json({
                    success: false,
                    message: 'Password must be at least 6 characters long',
                });
                return;
            }

            const result = await authService.register({
                email,
                password,
                firstName,
                lastName,
                phone,
                adminCode, // Pass admin code to service
            });

            const statusCode = result.success ? 201 : 400;
            res.status(statusCode).json(result);
        } catch (error: any) {
            console.error('Register controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    }

    async login(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = req.body;

            // Validation
            if (!email || !password) {
                res.status(400).json({
                    success: false,
                    message: 'Email and password are required',
                });
                return;
            }

            const result = await authService.login({ email, password });

            const statusCode = result.success ? 200 : 401;
            res.status(statusCode).json(result);
        } catch (error: any) {
            console.error('Login controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    }

    async getProfile(req: Request, res: Response): Promise<void> {
        try {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: 'Unauthorized',
                });
                return;
            }

            const user = await authService.getUserById(req.user.userId);

            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'User not found',
                });
                return;
            }

            res.status(200).json({
                success: true,
                user: user,
            });
        } catch (error: any) {
            console.error('Get profile controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    }

    async updateProfile(req: Request, res: Response): Promise<void> {
        try {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: 'Unauthorized',
                });
                return;
            }

            const { firstName, lastName, phone, password } = req.body;

            const result = await authService.updateProfile(req.user.userId, {
                firstName,
                lastName,
                phone,
                password,
            });

            const statusCode = result.success ? 200 : 400;
            res.status(statusCode).json(result);
        } catch (error: any) {
            console.error('Update profile controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    }

    async verifyToken(req: Request, res: Response): Promise<void> {
        try {
            const { token } = req.body;

            if (!token) {
                res.status(400).json({
                    success: false,
                    message: 'Token is required',
                });
                return;
            }

            const decoded = authService.verifyToken(token);

            if (!decoded) {
                res.status(401).json({
                    success: false,
                    message: 'Invalid or expired token',
                });
                return;
            }

            const user = await authService.getUserById(decoded.userId);

            res.status(200).json({
                success: true,
                data: user,
            });
        } catch (error: any) {
            console.error('Verify token controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    }

    async changePassword(req: Request, res: Response): Promise<void> {
        try {
            if (!req.user) {
                res.status(401).json({
                    success: false,
                    message: 'Unauthorized',
                });
                return;
            }

            const { currentPassword, newPassword } = req.body;

            // Validation
            if (!currentPassword || !newPassword) {
                res.status(400).json({
                    success: false,
                    message: 'Current password and new password are required',
                });
                return;
            }

            if (newPassword.length < 6) {
                res.status(400).json({
                    success: false,
                    message: 'New password must be at least 6 characters long',
                });
                return;
            }

            const result = await authService.changePassword(
                req.user.userId,
                currentPassword,
                newPassword
            );

            const statusCode = result.success ? 200 : 400;
            res.status(statusCode).json(result);
        } catch (error: any) {
            console.error('Change password controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    }
}

export default new AuthController();
