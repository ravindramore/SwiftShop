import ProductModel from '../models/ProductModel';
import { CartItem, InventoryAlert } from '../types';
import { Op } from 'sequelize';

export class InventoryService {
    async checkStock(productId: string): Promise<number> {
        try {
            const product = await ProductModel.findByPk(productId);
            return product ? product.stock : 0;
        } catch (error) {
            console.error('Error checking stock:', error);
            throw new Error('Failed to check stock');
        }
    }

    async validateInventory(items: CartItem[]): Promise<{ valid: boolean; message?: string }> {
        try {
            for (const item of items) {
                const product = await ProductModel.findByPk(item.productId);
                
                if (!product) {
                    return {
                        valid: false,
                        message: `Product ${item.productName || item.productId} not found`,
                    };
                }

                if (product.stock < item.quantity) {
                    return {
                        valid: false,
                        message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`,
                    };
                }
            }

            return { valid: true };
        } catch (error) {
            console.error('Error validating inventory:', error);
            throw new Error('Failed to validate inventory');
        }
    }

    async updateInventory(items: CartItem[]): Promise<void> {
        try {
            for (const item of items) {
                const product = await ProductModel.findByPk(item.productId);
                
                if (product) {
                    product.stock -= item.quantity;
                    await product.save();
                }
            }
        } catch (error) {
            console.error('Error updating inventory:', error);
            throw new Error('Failed to update inventory');
        }
    }

    async getLowStockProducts(threshold: number = 10): Promise<InventoryAlert[]> {
        try {
            const products = await ProductModel.findAll({
                where: {
                    stock: { [Op.lte]: threshold },
                },
            });

            return products.map(product => ({
                productId: product.id,
                productName: product.name,
                currentStock: product.stock,
                threshold,
            }));
        } catch (error) {
            console.error('Error fetching low stock products:', error);
            throw new Error('Failed to fetch low stock products');
        }
    }

    async restockProduct(productId: string, quantity: number): Promise<void> {
        try {
            const product = await ProductModel.findByPk(productId);
            
            if (!product) {
                throw new Error('Product not found');
            }

            product.stock += quantity;
            await product.save();
        } catch (error) {
            console.error('Error restocking product:', error);
            throw error;
        }
    }

    async addProduct(productId: string, stockLevel: number): Promise<void> {
        try {
            const product = await ProductModel.findByPk(productId);
            if (product) {
                product.stock = stockLevel;
                await product.save();
            }
        } catch (error) {
            console.error('Error adding product stock:', error);
            throw new Error('Failed to add product stock');
        }
    }

    async getAllStockLevels(): Promise<Map<string, number>> {
        try {
            const products = await ProductModel.findAll();
            const stockMap = new Map<string, number>();
            products.forEach(product => {
                stockMap.set(product.id, product.stock);
            });
            return stockMap;
        } catch (error) {
            console.error('Error fetching stock levels:', error);
            throw new Error('Failed to fetch stock levels');
        }
    }

    async isLowStock(productId: string, threshold: number): Promise<boolean> {
        const stock = await this.checkStock(productId);
        return stock < threshold;
    }

    async updateProductStock(productId: string, newStock: number): Promise<void> {
        try {
            const product = await ProductModel.findByPk(productId);
            
            if (!product) {
                throw new Error('Product not found');
            }

            product.stock = newStock;
            await product.save();
        } catch (error) {
            console.error('Error updating product stock:', error);
            throw error;
        }
    }
}

export default new InventoryService();
