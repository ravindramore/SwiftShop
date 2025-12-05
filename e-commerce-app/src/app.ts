import express from 'express';
import { json } from 'body-parser';
import { setProductRoutes } from './routes/productRoutes';
import { setCartRoutes } from './routes/cartRoutes';
import { setCheckoutRoutes } from './routes/checkoutRoutes';
import { setInventoryRoutes } from './routes/inventoryRoutes';
import { setAuthRoutes } from './routes/authRoutes';
import { setOrderRoutes } from './routes/orderRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(json());
app.use(express.static('public'));

setAuthRoutes(app);
setProductRoutes(app);
setCartRoutes(app);
setCheckoutRoutes(app);
setInventoryRoutes(app);
setOrderRoutes(app);

app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});