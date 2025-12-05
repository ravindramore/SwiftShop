import { Request, Response } from 'express';
import inventoryService from '../services/inventoryService';

export class InventoryController {
    async checkStock(req: Request, res: Response): Promise<void> {
        try {
            const { productId } = req.params;
            const stockLevel = await inventoryService.checkStock(productId);
            res.status(200).json({ success: true, data: { productId, stockLevel } });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getLowStockAlerts(req: Request, res: Response): Promise<void> {
        try {
            const threshold = req.query.threshold ? parseInt(req.query.threshold as string) : 10;
            const alerts = await inventoryService.getLowStockProducts(threshold);
            res.status(200).json({ success: true, data: alerts });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async restockProduct(req: Request, res: Response): Promise<void> {
        try {
            const { productId, quantity } = req.body;

            if (!productId || !quantity) {
                res.status(400).json({ success: false, message: 'productId and quantity are required' });
                return;
            }

            await inventoryService.restockProduct(productId, quantity);
            res.status(200).json({ success: true, message: 'Product restocked successfully' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getAllStockLevels(req: Request, res: Response): Promise<void> {
        try {
            const stockLevels = await inventoryService.getAllStockLevels();
            const stockArray = Array.from(stockLevels.entries()).map(([productId, stock]) => ({
                productId,
                stock,
            }));
            res.status(200).json({ success: true, data: stockArray });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async updateStock(req: Request, res: Response): Promise<void> {
        try {
            const { productId } = req.params;
            const { stock } = req.body;

            if (stock === undefined || stock < 0) {
                res.status(400).json({ success: false, message: 'Valid stock amount is required' });
                return;
            }

            await inventoryService.updateProductStock(productId, stock);
            res.status(200).json({ 
                success: true, 
                message: 'Stock updated successfully',
                data: { productId, stock }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default new InventoryController();
