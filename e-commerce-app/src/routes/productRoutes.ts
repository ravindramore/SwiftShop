import { Router, Application } from 'express';
import productController from '../controllers/productController';

const router = Router();

router.get('/', productController.getAllProducts.bind(productController));
router.get('/search', productController.searchProducts.bind(productController));
router.get('/:id', productController.getProductById.bind(productController));
router.post('/', productController.createProduct.bind(productController));
router.put('/:id', productController.updateProduct.bind(productController));
router.delete('/:id', productController.deleteProduct.bind(productController));

export function setProductRoutes(app: Application): void {
    app.use('/api/products', router);
}

export default setProductRoutes;
