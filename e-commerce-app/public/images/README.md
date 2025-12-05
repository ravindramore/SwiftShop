# Product Images Guide

## Image Naming Convention

All product images should be placed in the `public/images/` folder with the following names:

### Current Product Images Required:

1. **headphones.jpg** - Wireless Bluetooth Headphones
2. **smartwatch.jpg** - Smart Watch
3. **shoes.jpg** - Running Shoes
4. **yogamat.jpg** - Yoga Mat
5. **coffeemaker.jpg** - Coffee Maker
6. **blender.jpg** - Blender
7. **backpack.jpg** - Backpack
8. **sunglasses.jpg** - Sunglasses
9. **lamp.jpg** - Desk Lamp
10. **keyboard.jpg** - Mechanical Keyboard
11. **waterbottle.jpg** - Water Bottle
12. **phonecase.jpg** - Phone Case

## Image Specifications

- **Format**: JPG, PNG, or WebP
- **Recommended Size**: 800x800 pixels (square)
- **Maximum File Size**: 500KB per image
- **Aspect Ratio**: 1:1 (square) for best display

## How to Add Images

### Option 1: Use Your Own Images
1. Find or create product images
2. Rename them according to the list above
3. Copy them to `public/images/` folder

### Option 2: Use Placeholder Images (Temporary)
We've created placeholder images with the product names. These will display until you replace them with actual product images.

### Option 3: Use Free Stock Images
You can download free product images from:
- **Unsplash**: https://unsplash.com/
- **Pexels**: https://www.pexels.com/
- **Pixabay**: https://pixabay.com/

Search for the product name and download high-quality images.

## Adding New Products

When you add new products to the database, follow this naming convention:
- Use lowercase letters
- Replace spaces with hyphens or remove them
- Example: "Gaming Mouse" → `gamingmouse.jpg` or `gaming-mouse.jpg`

## Image Optimization Tips

For better performance:
1. Compress images using tools like:
   - TinyPNG (https://tinypng.com/)
   - Squoosh (https://squoosh.app/)
2. Use WebP format for modern browsers (smaller file size)
3. Keep dimensions around 800x800px for product images

## Current Image URLs in Database

All products currently reference images in the format:
```
/images/[productname].jpg
```

These are served from the `public/images/` folder.
