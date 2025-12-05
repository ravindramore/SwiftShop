import { Router, Application } from 'express';
import checkoutController from '../controllers/checkoutController';

const router = Router();

router.post('/process', checkoutController.processCheckout.bind(checkoutController));
router.post('/validate', checkoutController.validateCheckout.bind(checkoutController));

export function setCheckoutRoutes(app: Application): void {
    app.use('/api/checkout', router);
}

export default setCheckoutRoutes;
