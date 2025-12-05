import { Request, Response } from 'express';
import cartService from '../services/cartService';

export class CartController {
    async getCart(req: Request, res: Response): Promise<void> {
        try {
            const { userId } = req.params;
            
            if (!userId) {
                res.status(400).json({ success: false, message: 'User ID is required' });
                return;
            }

            const cart = await cartService.getCart(userId);
            res.status(200).json({ success: true, data: cart });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async addItem(req: Request, res: Response): Promise<void> {
        try {
            const { userId, productId, quantity } = req.body;
            
            if (!userId || !productId || !quantity) {
                res.status(400).json({ success: false, message: 'userId, productId, and quantity are required' });
                return;
            }

            const cart = await cartService.addItem(userId, productId, quantity);
            res.status(200).json({ success: true, data: cart, message: 'Item added to cart' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async removeItem(req: Request, res: Response): Promise<void> {
        try {
            const { userId, productId } = req.body;
            
            if (!userId || !productId) {
                res.status(400).json({ success: false, message: 'userId and productId are required' });
                return;
            }

            const cart = await cartService.removeItem(userId, productId);
            res.status(200).json({ success: true, data: cart, message: 'Item removed from cart' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async updateItem(req: Request, res: Response): Promise<void> {
        try {
            const { userId, productId, quantity } = req.body;
            
            if (!userId || !productId || quantity === undefined) {
                res.status(400).json({ success: false, message: 'userId, productId, and quantity are required' });
                return;
            }

            const cart = await cartService.updateQuantity(userId, productId, quantity);
            res.status(200).json({ success: true, data: cart, message: 'Cart updated' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async clearCart(req: Request, res: Response): Promise<void> {
        try {
            const { userId } = req.body;
            
            if (!userId) {
                res.status(400).json({ success: false, message: 'User ID is required' });
                return;
            }

            await cartService.clearCart(userId);
            res.status(200).json({ success: true, message: 'Cart cleared' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default new CartController();
