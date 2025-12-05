import CartModel from '../models/CartModel';
import ProductModel from '../models/ProductModel';
import { Cart, CartItem } from '../types';

export class CartService {
    async getCart(userId: string): Promise<Cart> {
        try {
            let cart = await CartModel.findOne({ where: { userId } });
            
            if (!cart) {
                cart = await CartModel.create({ userId, items: '[]' });
            }

            const items: CartItem[] = JSON.parse(cart.items);
            return {
                userId: cart.userId,
                items,
                sessionId: cart.sessionId,
            };
        } catch (error) {
            console.error('Error fetching cart:', error);
            throw new Error('Failed to fetch cart');
        }
    }

    async addItem(userId: string, productId: string, quantity: number): Promise<Cart> {
        try {
            const product = await ProductModel.findByPk(productId);
            if (!product) {
                throw new Error('Product not found');
            }

            if (product.stock < quantity) {
                throw new Error('Insufficient stock');
            }

            let cart = await CartModel.findOne({ where: { userId } });
            
            if (!cart) {
                cart = await CartModel.create({ userId, items: '[]' });
            }

            const items: CartItem[] = JSON.parse(cart.items);
            const existingItem = items.find(item => item.productId === productId);

            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                items.push({
                    productId,
                    quantity,
                    price: parseFloat(product.price.toString()),
                    productName: product.name,
                });
            }

            cart.items = JSON.stringify(items);
            await cart.save();

            return {
                userId: cart.userId,
                items,
                sessionId: cart.sessionId,
            };
        } catch (error) {
            console.error('Error adding item to cart:', error);
            throw error;
        }
    }

    async removeItem(userId: string, productId: string): Promise<Cart> {
        try {
            const cart = await CartModel.findOne({ where: { userId } });
            
            if (!cart) {
                throw new Error('Cart not found');
            }

            const items: CartItem[] = JSON.parse(cart.items);
            const filteredItems = items.filter(item => item.productId !== productId);

            cart.items = JSON.stringify(filteredItems);
            await cart.save();

            return {
                userId: cart.userId,
                items: filteredItems,
                sessionId: cart.sessionId,
            };
        } catch (error) {
            console.error('Error removing item from cart:', error);
            throw error;
        }
    }

    async updateQuantity(userId: string, productId: string, quantity: number): Promise<Cart> {
        try {
            if (quantity <= 0) {
                return this.removeItem(userId, productId);
            }

            const product = await ProductModel.findByPk(productId);
            if (!product) {
                throw new Error('Product not found');
            }

            if (product.stock < quantity) {
                throw new Error('Insufficient stock');
            }

            const cart = await CartModel.findOne({ where: { userId } });
            
            if (!cart) {
                throw new Error('Cart not found');
            }

            const items: CartItem[] = JSON.parse(cart.items);
            const item = items.find(item => item.productId === productId);

            if (item) {
                item.quantity = quantity;
            }

            cart.items = JSON.stringify(items);
            await cart.save();

            return {
                userId: cart.userId,
                items,
                sessionId: cart.sessionId,
            };
        } catch (error) {
            console.error('Error updating cart quantity:', error);
            throw error;
        }
    }

    async clearCart(userId: string): Promise<void> {
        try {
            const cart = await CartModel.findOne({ where: { userId } });
            
            if (cart) {
                cart.items = '[]';
                await cart.save();
            }
        } catch (error) {
            console.error('Error clearing cart:', error);
            throw new Error('Failed to clear cart');
        }
    }

    async getCartTotal(userId: string): Promise<number> {
        try {
            const cart = await this.getCart(userId);
            return cart.items.reduce((total, item) => {
                return total + (item.price || 0) * item.quantity;
            }, 0);
        } catch (error) {
            console.error('Error calculating cart total:', error);
            throw new Error('Failed to calculate cart total');
        }
    }
}

export default new CartService();
