import { Request, Response } from 'express';
import orderService from '../services/orderService';
import receiptService from '../services/receiptService';
import { OrderStatus } from '../types';

export class OrderController {
    async getOrderById(req: Request, res: Response): Promise<void> {
        try {
            const { orderId } = req.params;
            const order = await orderService.getOrderById(orderId);

            if (!order) {
                res.status(404).json({ success: false, message: 'Order not found' });
                return;
            }

            res.status(200).json({ success: true, data: order });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getOrderHistory(req: Request, res: Response): Promise<void> {
        try {
            const { userId } = req.params;
            const orders = await orderService.getOrderHistory(userId);
            res.status(200).json({ success: true, data: orders });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async updateOrderStatus(req: Request, res: Response): Promise<void> {
        try {
            const { orderId } = req.params;
            const { status } = req.body;

            if (!status) {
                res.status(400).json({ success: false, message: 'Status is required' });
                return;
            }

            const validStatuses: OrderStatus[] = ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'];
            if (!validStatuses.includes(status)) {
                res.status(400).json({ success: false, message: 'Invalid status' });
                return;
            }

            const order = await orderService.updateOrderStatus(orderId, status);
            res.status(200).json({ success: true, data: order, message: 'Order status updated' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getReceipt(req: Request, res: Response): Promise<void> {
        try {
            const { orderId } = req.params;
            const { format } = req.query;

            const order = await orderService.getOrderById(orderId);

            if (!order) {
                res.status(404).json({ success: false, message: 'Order not found' });
                return;
            }

            if (format === 'pdf') {
                const filePath = await receiptService.generatePDFReceipt(order);
                res.download(filePath, `receipt-${orderId}.pdf`);
            } else {
                const html = receiptService.generateHTMLReceipt(order);
                res.setHeader('Content-Type', 'text/html');
                res.send(html);
            }
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default new OrderController();
