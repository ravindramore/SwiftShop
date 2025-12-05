import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserModel from '../models/UserModel';
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d'; // Token expires in 7 days
const SALT_ROUNDS = 10;

interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    adminCode?: string; // Optional admin code
}

interface LoginData {
    email: string;
    password: string;
}

interface UserResponse {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    isAdmin?: boolean;
    createdAt?: Date;
}

interface AuthResponse {
    success: boolean;
    message: string;
    user?: UserResponse;
    token?: string;
}

export class AuthService {
    async register(data: RegisterData): Promise<AuthResponse> {
        try {
            // Check if user already exists
            const existingUser = await UserModel.findOne({ where: { email: data.email } });
            if (existingUser) {
                return {
                    success: false,
                    message: 'User with this email already exists',
                };
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

            // Check if admin code is provided and valid
            const isAdmin = !!(data.adminCode && data.adminCode === process.env.ADMIN_SECRET_CODE);

            // Create user
            const user = await UserModel.create({
                id: uuidv4(),
                email: data.email,
                password: hashedPassword,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                isAdmin: isAdmin, // Set admin status based on code
            });

            // Generate JWT token
            const token = this.generateToken(user.id, user.email);

            // Return user data (without password)
            const userResponse: UserResponse = {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                isAdmin: user.isAdmin || false,
            };

            return {
                success: true,
                message: 'User registered successfully',
                user: userResponse,
                token,
            };
        } catch (error: any) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: 'Failed to register user',
            };
        }
    }

    async login(data: LoginData): Promise<AuthResponse> {
        try {
            // Find user by email
            const user = await UserModel.findOne({ where: { email: data.email } });
            if (!user) {
                return {
                    success: false,
                    message: 'Invalid email or password',
                };
            }

            // Verify password
            const isPasswordValid = await bcrypt.compare(data.password, user.password);
            if (!isPasswordValid) {
                return {
                    success: false,
                    message: 'Invalid email or password',
                };
            }

            // Generate JWT token
            const token = this.generateToken(user.id, user.email);

            // Return user data (without password)
            const userResponse: UserResponse = {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                isAdmin: user.isAdmin || false,
            };

            return {
                success: true,
                message: 'Login successful',
                user: userResponse,
                token,
            };
        } catch (error: any) {
            console.error('Login error:', error);
            return {
                success: false,
                message: 'Failed to login',
            };
        }
    }

    async getUserById(userId: string): Promise<UserResponse | null> {
        try {
            const user = await UserModel.findByPk(userId);
            if (!user) {
                return null;
            }

            return {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                isAdmin: user.isAdmin || false,
                createdAt: user.createdAt,
            };
        } catch (error) {
            console.error('Error fetching user:', error);
            return null;
        }
    }

    async updateProfile(userId: string, data: Partial<RegisterData>): Promise<AuthResponse> {
        try {
            const user = await UserModel.findByPk(userId);
            if (!user) {
                return {
                    success: false,
                    message: 'User not found',
                };
            }

            // Update allowed fields
            if (data.firstName) user.firstName = data.firstName;
            if (data.lastName) user.lastName = data.lastName;
            if (data.phone) user.phone = data.phone;
            
            // Update password if provided
            if (data.password) {
                user.password = await bcrypt.hash(data.password, SALT_ROUNDS);
            }

            await user.save();

            const userResponse: UserResponse = {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                isAdmin: user.isAdmin || false,
            };

            return {
                success: true,
                message: 'Profile updated successfully',
                user: userResponse,
            };
        } catch (error: any) {
            console.error('Update profile error:', error);
            return {
                success: false,
                message: 'Failed to update profile',
            };
        }
    }

    generateToken(userId: string, email: string): string {
        return jwt.sign(
            { userId, email },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );
    }

    verifyToken(token: string): { userId: string; email: string } | null {
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
            return decoded;
        } catch (error) {
            console.error('Token verification error:', error);
            return null;
        }
    }

    async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<AuthResponse> {
        try {
            const user = await UserModel.findByPk(userId);
            if (!user) {
                return {
                    success: false,
                    message: 'User not found',
                };
            }

            // Verify current password
            const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
            if (!isPasswordValid) {
                return {
                    success: false,
                    message: 'Current password is incorrect',
                };
            }

            // Hash new password
            const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
            user.password = hashedPassword;
            await user.save();

            return {
                success: true,
                message: 'Password changed successfully',
            };
        } catch (error: any) {
            console.error('Change password error:', error);
            return {
                success: false,
                message: 'Failed to change password',
            };
        }
    }
}

export default new AuthService();
