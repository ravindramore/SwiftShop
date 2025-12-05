import ProductModel from '../models/ProductModel';
import sequelize from '../config/database';

async function updateImageExtensions() {
    try {
        await sequelize.authenticate();
        console.log('Database connected');

        const imageMapping = {
            'Wireless Bluetooth Headphones': '/images/headphones.svg',
            'Smart Watch': '/images/smartwatch.svg',
            'Running Shoes': '/images/shoes.svg',
            'Yoga Mat': '/images/yogamat.svg',
            'Coffee Maker': '/images/coffeemaker.svg',
            'Blender': '/images/blender.svg',
            'Backpack': '/images/backpack.svg',
            'Sunglasses': '/images/sunglasses.svg',
            'Desk Lamp': '/images/lamp.svg',
            'Mechanical Keyboard': '/images/keyboard.svg',
            'Water Bottle': '/images/waterbottle.svg',
            'Phone Case': '/images/phonecase.svg',
        };

        console.log('Updating product images to .svg extension...\n');

        for (const [productName, imageUrl] of Object.entries(imageMapping)) {
            const result = await ProductModel.update(
                { imageUrl },
                { where: { name: productName } }
            );
            
            if (result[0] > 0) {
                console.log(`✓ Updated ${productName} -> ${imageUrl}`);
            } else {
                console.log(`✗ Product not found: ${productName}`);
            }
        }

        console.log('\n✓ Image URLs updated successfully!');
        await sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('Error updating images:', error);
        process.exit(1);
    }
}

updateImageExtensions();
