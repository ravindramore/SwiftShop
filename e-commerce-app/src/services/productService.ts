import ProductModel from '../models/ProductModel';
import { Product, FilterOptions } from '../types';
import { Op } from 'sequelize';

export class ProductService {
    async getAllProducts(filters?: FilterOptions): Promise<Product[]> {
        try {
            const where: any = {};
            const order: any[] = [];

            // Apply filters
            if (filters?.category) {
                where.category = filters.category;
            }
            if (filters?.minPrice !== undefined || filters?.maxPrice !== undefined) {
                where.price = {};
                if (filters.minPrice !== undefined) where.price[Op.gte] = filters.minPrice;
                if (filters.maxPrice !== undefined) where.price[Op.lte] = filters.maxPrice;
            }
            if (filters?.minRating !== undefined) {
                where.rating = { [Op.gte]: filters.minRating };
            }
            if (filters?.search) {
                where[Op.or] = [
                    { name: { [Op.like]: `%${filters.search}%` } },
                    { description: { [Op.like]: `%${filters.search}%` } },
                ];
            }

            // Apply sorting
            if (filters?.sort) {
                switch (filters.sort) {
                    case 'price_asc':
                        order.push(['price', 'ASC']);
                        break;
                    case 'price_desc':
                        order.push(['price', 'DESC']);
                        break;
                    case 'rating_desc':
                        order.push(['rating', 'DESC']);
                        break;
                    case 'name_asc':
                        order.push(['name', 'ASC']);
                        break;
                }
            }

            const products = await ProductModel.findAll({ where, order });
            return products.map(p => p.toJSON() as Product);
        } catch (error) {
            console.error('Error fetching products:', error);
            throw new Error('Failed to fetch products');
        }
    }

    async getProductById(productId: string): Promise<Product | null> {
        try {
            const product = await ProductModel.findByPk(productId);
            return product ? (product.toJSON() as Product) : null;
        } catch (error) {
            console.error('Error fetching product:', error);
            throw new Error('Failed to fetch product');
        }
    }

    async searchProducts(query: string): Promise<Product[]> {
        try {
            const products = await ProductModel.findAll({
                where: {
                    [Op.or]: [
                        { name: { [Op.like]: `%${query}%` } },
                        { description: { [Op.like]: `%${query}%` } },
                        { category: { [Op.like]: `%${query}%` } },
                    ],
                },
            });
            return products.map(p => p.toJSON() as Product);
        } catch (error) {
            console.error('Error searching products:', error);
            throw new Error('Failed to search products');
        }
    }

    async updateStock(productId: string, quantity: number): Promise<void> {
        try {
            const product = await ProductModel.findByPk(productId);
            if (!product) {
                throw new Error('Product not found');
            }
            product.stock -= quantity;
            await product.save();
        } catch (error) {
            console.error('Error updating stock:', error);
            throw error;
        }
    }

    async checkLowStock(threshold: number = 10): Promise<Product[]> {
        try {
            const products = await ProductModel.findAll({
                where: {
                    stock: { [Op.lte]: threshold },
                },
            });
            return products.map(p => p.toJSON() as Product);
        } catch (error) {
            console.error('Error checking low stock:', error);
            throw new Error('Failed to check low stock');
        }
    }

    async createProduct(productData: Partial<Product>): Promise<Product> {
        try {
            const product = await ProductModel.create(productData as any);
            return product.toJSON() as Product;
        } catch (error) {
            console.error('Error creating product:', error);
            throw new Error('Failed to create product');
        }
    }

    async updateProduct(productId: string, productData: Partial<Product>): Promise<Product | null> {
        try {
            const product = await ProductModel.findByPk(productId);
            if (!product) {
                return null;
            }

            await product.update(productData);
            return product.toJSON() as Product;
        } catch (error) {
            console.error('Error updating product:', error);
            throw new Error('Failed to update product');
        }
    }

    async deleteProduct(productId: string): Promise<boolean> {
        try {
            const product = await ProductModel.findByPk(productId);
            if (!product) {
                return false;
            }

            await product.destroy();
            return true;
        } catch (error) {
            console.error('Error deleting product:', error);
            throw new Error('Failed to delete product');
        }
    }
}

export default new ProductService();
