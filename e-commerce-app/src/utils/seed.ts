import ProductModel from '../models/ProductModel';
import DiscountCodeModel from '../models/DiscountCodeModel';

export async function seedDatabase(): Promise<void> {
    try {
        // Check if products already exist
        const productCount = await ProductModel.count();
        
        if (productCount === 0) {
            console.log('Seeding database with sample data...');
            
            // Seed products
            const products = [
                {
                    name: 'Wireless Bluetooth Headphones',
                    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life',
                    price: 79.99,
                    category: 'Electronics',
                    rating: 4.5,
                    stock: 50,
                    imageUrl: '/images/headphones.svg',
                },
                {
                    name: 'Smart Watch',
                    description: 'Fitness tracker with heart rate monitor, GPS, and waterproof design',
                    price: 199.99,
                    category: 'Electronics',
                    rating: 4.7,
                    stock: 30,
                    imageUrl: '/images/smartwatch.svg',
                },
                {
                    name: 'Running Shoes',
                    description: 'Comfortable running shoes with cushioned sole and breathable material',
                    price: 89.99,
                    category: 'Sports',
                    rating: 4.3,
                    stock: 100,
                    imageUrl: '/images/shoes.svg',
                },
                {
                    name: 'Yoga Mat',
                    description: 'Premium non-slip yoga mat with carrying strap, perfect for all yoga styles',
                    price: 29.99,
                    category: 'Sports',
                    rating: 4.6,
                    stock: 75,
                    imageUrl: '/images/yogamat.svg',
                },
                {
                    name: 'Coffee Maker',
                    description: 'Programmable coffee maker with 12-cup capacity and auto-brew feature',
                    price: 59.99,
                    category: 'Home',
                    rating: 4.4,
                    stock: 40,
                    imageUrl: '/images/coffeemaker.svg',
                },
                {
                    name: 'Blender',
                    description: 'High-speed blender with multiple settings for smoothies, soups, and more',
                    price: 49.99,
                    category: 'Home',
                    rating: 4.2,
                    stock: 60,
                    imageUrl: '/images/blender.svg',
                },
                {
                    name: 'Backpack',
                    description: 'Durable travel backpack with laptop compartment and multiple pockets',
                    price: 45.99,
                    category: 'Fashion',
                    rating: 4.5,
                    stock: 80,
                    imageUrl: '/images/backpack.svg',
                },
                {
                    name: 'Sunglasses',
                    description: 'Polarized sunglasses with UV protection and stylish design',
                    price: 35.99,
                    category: 'Fashion',
                    rating: 4.3,
                    stock: 120,
                    imageUrl: '/images/sunglasses.svg',
                },
                {
                    name: 'Desk Lamp',
                    description: 'LED desk lamp with adjustable brightness and USB charging port',
                    price: 39.99,
                    category: 'Office',
                    rating: 4.6,
                    stock: 55,
                    imageUrl: '/images/lamp.svg',
                },
                {
                    name: 'Mechanical Keyboard',
                    description: 'RGB mechanical keyboard with customizable keys and tactile switches',
                    price: 119.99,
                    category: 'Electronics',
                    rating: 4.8,
                    stock: 8,
                    imageUrl: '/images/keyboard.svg',
                },
                {
                    name: 'Water Bottle',
                    description: 'Insulated stainless steel water bottle keeps drinks cold for 24 hours',
                    price: 24.99,
                    category: 'Sports',
                    rating: 4.7,
                    stock: 150,
                    imageUrl: '/images/waterbottle.svg',
                },
                {
                    name: 'Phone Case',
                    description: 'Protective phone case with shock absorption and slim design',
                    price: 19.99,
                    category: 'Electronics',
                    rating: 4.4,
                    stock: 200,
                    imageUrl: '/images/phonecase.svg',
                },
            ];

            await ProductModel.bulkCreate(products);
            console.log(`✓ Seeded ${products.length} products`);

            // Seed discount codes
            const discountCodes = [
                {
                    code: 'WELCOME10',
                    type: 'percent' as const,
                    value: 10,
                    minPurchase: 50,
                    active: true,
                },
                {
                    code: 'SAVE20',
                    type: 'fixed' as const,
                    value: 20,
                    minPurchase: 100,
                    active: true,
                },
                {
                    code: 'FREESHIP',
                    type: 'fixed' as const,
                    value: 10,
                    minPurchase: 0,
                    active: true,
                },
            ];

            await DiscountCodeModel.bulkCreate(discountCodes);
            console.log(`✓ Seeded ${discountCodes.length} discount codes`);
        } else {
            console.log('Database already contains data, skipping seed');
        }
    } catch (error) {
        console.error('Error seeding database:', error);
        throw error;
    }
}
