import { Router, Application } from 'express';
import cartController from '../controllers/cartController';

const router = Router();

router.get('/:userId', cartController.getCart.bind(cartController));
router.post('/add', cartController.addItem.bind(cartController));
router.post('/remove', cartController.removeItem.bind(cartController));
router.put('/update', cartController.updateItem.bind(cartController));
router.post('/clear', cartController.clearCart.bind(cartController));

export function setCartRoutes(app: Application): void {
    app.use('/api/cart', router);
}

export default setCartRoutes;
