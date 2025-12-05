import OrderModel from '../models/OrderModel';
import { Order, CartItem, OrderStatus, ShippingAddress, PaymentInfo } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class OrderService {
    async createOrder(
        userId: string,
        items: CartItem[],
        subtotal: number,
        discount: number,
        tax: number,
        shipping: number,
        shippingAddress?: ShippingAddress,
        paymentInfo?: PaymentInfo
    ): Promise<Order> {
        try {
            const total = subtotal - discount + tax + shipping;
            
            const order = await OrderModel.create({
                id: uuidv4(),
                userId,
                items: JSON.stringify(items),
                subtotal,
                discount,
                tax,
                shipping,
                total,
                status: 'Pending',
                shippingAddress: shippingAddress ? JSON.stringify(shippingAddress) : undefined,
                paymentInfo: paymentInfo ? JSON.stringify(paymentInfo) : undefined,
            });

            return this.formatOrder(order);
        } catch (error) {
            console.error('Error creating order:', error);
            throw new Error('Failed to create order');
        }
    }

    async getOrderById(orderId: string): Promise<Order | null> {
        try {
            const order = await OrderModel.findByPk(orderId);
            return order ? this.formatOrder(order) : null;
        } catch (error) {
            console.error('Error fetching order:', error);
            throw new Error('Failed to fetch order');
        }
    }

    async getOrderHistory(userId: string): Promise<Order[]> {
        try {
            const orders = await OrderModel.findAll({
                where: { userId },
                order: [['createdAt', 'DESC']],
            });
            return orders.map(order => this.formatOrder(order));
        } catch (error) {
            console.error('Error fetching order history:', error);
            throw new Error('Failed to fetch order history');
        }
    }

    async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
        try {
            const order = await OrderModel.findByPk(orderId);
            
            if (!order) {
                throw new Error('Order not found');
            }

            order.status = status;
            await order.save();

            return this.formatOrder(order);
        } catch (error) {
            console.error('Error updating order status:', error);
            throw error;
        }
    }

    async getOrdersByStatus(status: OrderStatus): Promise<Order[]> {
        try {
            const orders = await OrderModel.findAll({
                where: { status },
                order: [['createdAt', 'DESC']],
            });
            return orders.map(order => this.formatOrder(order));
        } catch (error) {
            console.error('Error fetching orders by status:', error);
            throw new Error('Failed to fetch orders');
        }
    }

    private formatOrder(orderModel: any): Order {
        return {
            orderId: orderModel.id,
            userId: orderModel.userId,
            items: JSON.parse(orderModel.items),
            subtotal: parseFloat(orderModel.subtotal),
            discount: parseFloat(orderModel.discount),
            tax: parseFloat(orderModel.tax),
            shipping: parseFloat(orderModel.shipping),
            total: parseFloat(orderModel.total),
            status: orderModel.status,
            shippingAddress: orderModel.shippingAddress ? JSON.parse(orderModel.shippingAddress) : undefined,
            paymentInfo: orderModel.paymentInfo ? JSON.parse(orderModel.paymentInfo) : undefined,
            createdAt: orderModel.createdAt,
            updatedAt: orderModel.updatedAt,
        };
    }
}

export default new OrderService();
