import { Router, Application } from 'express';
import orderController from '../controllers/orderController';

const router = Router();

router.get('/:orderId', orderController.getOrderById.bind(orderController));
router.get('/history/:userId', orderController.getOrderHistory.bind(orderController));
router.put('/:orderId/status', orderController.updateOrderStatus.bind(orderController));
router.get('/:orderId/receipt', orderController.getReceipt.bind(orderController));

export function setOrderRoutes(app: Application): void {
    app.use('/api/orders', router);
}

export default setOrderRoutes;
