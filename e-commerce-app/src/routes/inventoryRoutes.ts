import { Router, Application } from 'express';
import inventoryController from '../controllers/inventoryController';

const router = Router();

router.get('/stock/:productId', inventoryController.checkStock.bind(inventoryController));
router.get('/low-stock', inventoryController.getLowStockAlerts.bind(inventoryController));
router.get('/all', inventoryController.getAllStockLevels.bind(inventoryController));
router.post('/restock', inventoryController.restockProduct.bind(inventoryController));
router.put('/:productId/stock', inventoryController.updateStock.bind(inventoryController));

export function setInventoryRoutes(app: Application): void {
    app.use('/api/inventory', router);
}

export default setInventoryRoutes;
