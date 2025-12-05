const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '../../public/images');

// List of image files to rename
const imageFiles = [
    'headphones',
    'smartwatch',
    'shoes',
    'yogamat',
    'coffeemaker',
    'blender',
    'backpack',
    'sunglasses',
    'lamp',
    'keyboard',
    'waterbottle',
    'phonecase'
];

console.log('Renaming .jpg files to .svg...\n');

imageFiles.forEach(fileName => {
    const oldPath = path.join(imagesDir, `${fileName}.jpg`);
    const newPath = path.join(imagesDir, `${fileName}.svg`);
    
    if (fs.existsSync(oldPath)) {
        fs.renameSync(oldPath, newPath);
        console.log(`✓ Renamed ${fileName}.jpg -> ${fileName}.svg`);
    } else {
        console.log(`✗ File not found: ${fileName}.jpg`);
    }
});

console.log('\n✓ All files renamed successfully!');
console.log('\nNext step: Run the update script to update database image URLs');
console.log('Command: npm run ts-node src/utils/updateImageExtensions.ts');
