import express from 'express';
import cors from 'cors';
import { connectToDatabase } from './config/database';
import { setProductRoutes } from './routes/productRoutes';
import { setCartRoutes } from './routes/cartRoutes';
import { setCheckoutRoutes } from './routes/checkoutRoutes';
import { setInventoryRoutes } from './routes/inventoryRoutes';
import { setOrderRoutes } from './routes/orderRoutes';
import { setAuthRoutes } from './routes/authRoutes';
import { errorHandler } from './middleware/errorHandler';
import { seedDatabase } from './utils/seed';


const app = express();
const PORT = process.env.PORT || 3000;

// Set default admin secret code if not provided in environment
if (!process.env.ADMIN_SECRET_CODE) {
    process.env.ADMIN_SECRET_CODE = 'ADMIN2024'; // Default code for development
    console.log('⚠️  Using default admin code: ADMIN2024');
    console.log('⚠️  Set ADMIN_SECRET_CODE environment variable for production');
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Root route
app.get('/', (_req, res) => {
    res.json({
        message: 'SwiftShop API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            products: '/api/products',
            cart: '/api/cart',
            checkout: '/api/checkout',
            orders: '/api/orders',
            inventory: '/api/inventory',
        },
    });
});

// Routes
setAuthRoutes(app);
setProductRoutes(app);
setCartRoutes(app);
setCheckoutRoutes(app);
setInventoryRoutes(app);
setOrderRoutes(app);

// Error handler
app.use(errorHandler);

// Initialize database and start server
const startServer = async () => {
    try {
        await connectToDatabase();
        
        // Seed database with sample data
        await seedDatabase();
        
        app.listen(PORT, () => {
            console.log(`✓ Server is running on http://localhost:${PORT}`);
            console.log(`✓ Database connected and synchronized`);
            console.log(`✓ Sample data loaded`);
            console.log(`\nAvailable endpoints:`);
            console.log(`  - GET  http://localhost:${PORT}/api/products`);
            console.log(`  - GET  http://localhost:${PORT}/api/cart/:userId`);
            console.log(`  - POST http://localhost:${PORT}/api/checkout/process`);
            console.log(`  - GET  http://localhost:${PORT}/api/orders/history/:userId`);
            console.log(`  - GET  http://localhost:${PORT}/api/inventory/low-stock`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
