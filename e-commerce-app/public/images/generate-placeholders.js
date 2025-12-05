const fs = require('fs');
const path = require('path');

// Product names matching the database seed
const products = [
    { name: 'headphones', label: 'Wireless Headphones' },
    { name: 'smartwatch', label: 'Smart Watch' },
    { name: 'shoes', label: 'Running Shoes' },
    { name: 'yogamat', label: 'Yoga Mat' },
    { name: 'coffeemaker', label: 'Coffee Maker' },
    { name: 'blender', label: 'Blender' },
    { name: 'backpack', label: 'Backpack' },
    { name: 'sunglasses', label: 'Sunglasses' },
    { name: 'lamp', label: 'Desk Lamp' },
    { name: 'keyboard', label: 'Mechanical Keyboard' },
    { name: 'waterbottle', label: 'Water Bottle' },
    { name: 'phonecase', label: 'Phone Case' },
];

// Color palette for different products
const colors = [
    '#4A90E2', '#E24A4A', '#4AE290', '#E2C04A', 
    '#9B4AE2', '#E24A90', '#4AE2C0', '#E2904A',
    '#4A4AE2', '#90E24A', '#E24AE2', '#4AE24A'
];

// Create SVG placeholder for each product
products.forEach((product, index) => {
    const color = colors[index % colors.length];
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="800" height="800" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="800" fill="${color}"/>
  <text x="50%" y="45%" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="white" text-anchor="middle">
    ${product.label}
  </text>
  <text x="50%" y="55%" font-family="Arial, sans-serif" font-size="32" fill="rgba(255,255,255,0.8)" text-anchor="middle">
    Product Image
  </text>
  <circle cx="400" cy="280" r="80" fill="rgba(255,255,255,0.3)"/>
  <rect x="360" y="240" width="80" height="80" rx="10" fill="rgba(255,255,255,0.5)"/>
</svg>`;

    const filePath = path.join(__dirname, `${product.name}.svg`);
    fs.writeFileSync(filePath, svg);
    console.log(`Created: ${product.name}.svg`);
});

console.log('\n✓ All placeholder images created successfully!');
console.log('\nNote: These are SVG placeholders. For production, replace with actual product images (JPG/PNG).');
console.log('You can convert SVG to JPG using online tools or image editors.');
