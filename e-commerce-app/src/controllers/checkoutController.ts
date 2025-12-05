import { Request, Response } from 'express';
import orderService from '../services/orderService';
import inventoryService from '../services/inventoryService';
import cartService from '../services/cartService';
import discountService from '../services/discountService';
import { ShippingAddress, PaymentInfo } from '../types';

export class CheckoutController {
    async processCheckout(req: Request, res: Response): Promise<void> {
        try {
            const { userId, discountCode, shippingAddress, paymentInfo, items } = req.body;

            if (!userId) {
                res.status(400).json({ success: false, message: 'User ID is required' });
                return;
            }

            // Get cart items from request or database
            let cartItems = items;
            if (!cartItems || cartItems.length === 0) {
                const cart = await cartService.getCart(userId);
                cartItems = cart.items;
            }
            
            if (!cartItems || cartItems.length === 0) {
                res.status(400).json({ success: false, message: 'Cart is empty' });
                return;
            }

            // Normalize cart items (map 'id' to 'productId' if needed)
            const normalizedItems = cartItems.map((item: any) => ({
                productId: item.productId || item.id,
                productName: item.productName || item.name,
                price: item.price,
                quantity: item.quantity
            }));

            // Validate inventory
            const inventoryCheck = await inventoryService.validateInventory(normalizedItems);
            if (!inventoryCheck.valid) {
                res.status(400).json({ success: false, message: inventoryCheck.message });
                return;
            }

            // Calculate subtotal
            const subtotal = normalizedItems.reduce((sum: number, item: { price: number; quantity: number }) => sum + (item.price || 0) * item.quantity, 0);

            // Apply discount if provided
            let discount = 0;
            if (discountCode) {
                const discountResult = await discountService.validateDiscountCode(discountCode, subtotal);
                if (discountResult.valid) {
                    discount = discountResult.discount;
                } else {
                    res.status(400).json({ success: false, message: discountResult.message });
                    return;
                }
            }

            // Calculate tax (example: 8%)
            const tax = (subtotal - discount) * 0.08;

            // Calculate shipping (example: $10 flat rate, free over $100)
            const shipping = subtotal >= 100 ? 0 : 10;

            // Create order
            const order = await orderService.createOrder(
                userId,
                normalizedItems,
                subtotal,
                discount,
                tax,
                shipping,
                shippingAddress as ShippingAddress,
                paymentInfo as PaymentInfo
            );

            // Update inventory
            await inventoryService.updateInventory(normalizedItems);

            // Clear cart
            await cartService.clearCart(userId);

            // Update order status to Paid (mock payment success)
            await orderService.updateOrderStatus(order.orderId, 'Paid');

            res.status(200).json({
                success: true,
                message: 'Order placed successfully',
                data: order,
            });
        } catch (error: any) {
            console.error('Checkout error:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async validateCheckout(req: Request, res: Response): Promise<void> {
        try {
            const { userId, discountCode, items } = req.body;

            if (!userId) {
                res.status(400).json({ success: false, message: 'User ID is required' });
                return;
            }

            // Get cart items from request or database
            let cartItems = items;
            if (!cartItems || cartItems.length === 0) {
                const cart = await cartService.getCart(userId);
                cartItems = cart.items;
            }
            
            if (!cartItems || cartItems.length === 0) {
                res.status(400).json({ success: false, message: 'Cart is empty' });
                return;
            }

            // Normalize cart items (map 'id' to 'productId' if needed)
            const normalizedItems = cartItems.map((item: any) => ({
                productId: item.productId || item.id,
                productName: item.productName || item.name,
                price: item.price,
                quantity: item.quantity
            }));

            // Validate inventory
            const inventoryCheck = await inventoryService.validateInventory(normalizedItems);
            if (!inventoryCheck.valid) {
                res.status(400).json({ success: false, message: inventoryCheck.message, valid: false });
                return;
            }

            // Calculate subtotal
            const subtotal = normalizedItems.reduce((sum: number, item: any) => sum + (item.price || 0) * item.quantity, 0);

            // Validate discount if provided
            let discount = 0;
            let discountMessage = '';
            if (discountCode) {
                const discountResult = await discountService.validateDiscountCode(discountCode, subtotal);
                if (discountResult.valid) {
                    discount = discountResult.discount;
                    discountMessage = `Discount applied: $${discount.toFixed(2)}`;
                } else {
                    discountMessage = discountResult.message || 'Invalid discount code';
                }
            }

            // Calculate totals
            const tax = (subtotal - discount) * 0.08;
            const shipping = subtotal >= 100 ? 0 : 10;
            const total = subtotal - discount + tax + shipping;

            res.status(200).json({
                success: true,
                valid: true,
                data: {
                    subtotal,
                    discount,
                    tax,
                    shipping,
                    total,
                    discountMessage,
                },
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default new CheckoutController();
