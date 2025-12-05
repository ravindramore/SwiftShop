import { Request, Response } from 'express';
import productService from '../services/productService';
import { FilterOptions } from '../types';

export class ProductController {
    async getAllProducts(req: Request, res: Response): Promise<void> {
        try {
            const filters: FilterOptions = {
                category: req.query.category as string,
                minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
                maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
                minRating: req.query.minRating ? parseFloat(req.query.minRating as string) : undefined,
                search: req.query.search as string,
                sort: req.query.sort as any,
            };

            const products = await productService.getAllProducts(filters);
            res.status(200).json(products);
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async getProductById(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const product = await productService.getProductById(id);
            
            if (!product) {
                res.status(404).json({ success: false, message: 'Product not found' });
                return;
            }

            res.status(200).json(product);
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async searchProducts(req: Request, res: Response): Promise<void> {
        try {
            const { q } = req.query;
            
            if (!q) {
                res.status(400).json({ success: false, message: 'Search query is required' });
                return;
            }

            const products = await productService.searchProducts(q as string);
            res.status(200).json({ success: true, data: products });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async createProduct(req: Request, res: Response): Promise<void> {
        try {
            const product = await productService.createProduct(req.body);
            res.status(201).json(product);
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async updateProduct(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const product = await productService.updateProduct(id, req.body);
            
            if (!product) {
                res.status(404).json({ success: false, message: 'Product not found' });
                return;
            }

            res.status(200).json(product);
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async deleteProduct(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const success = await productService.deleteProduct(id);
            
            if (!success) {
                res.status(404).json({ success: false, message: 'Product not found' });
                return;
            }

            res.status(200).json({ success: true, message: 'Product deleted successfully' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default new ProductController();
