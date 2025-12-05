# E-Commerce Mini Application

This is a full-featured e-commerce application with user authentication, role-based access control (RBAC), product catalog, shopping cart, checkout flow, and comprehensive admin management tools. Built with TypeScript, Express, and SQLite.

## ✨ Features

### Core Shopping Features
- **Product Catalog**: Browse and filter products by category, price, and rating
- **Shopping Cart**: Add, remove, and adjust quantities with real-time totals
- **Checkout Flow**: Apply discount codes, validate inventory, and complete orders
- **Order Management**: View order history with detailed receipts (PDF generation)
- **Real-time Inventory**: Automatic stock updates and low-stock warnings

### Authentication & Security
- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Protected Routes**: Page-level access control
- **Role-Based Access Control (RBAC)**: Admin and regular user roles
- **Secure Signup**: Optional admin code during registration for instant admin access

### Admin Features
- **Admin Panel**: Complete product management (CRUD operations)
- **Inventory Dashboard**: Stock level monitoring and management
- **Product Management**: Add, edit, delete products with image upload
- **Search & Filters**: Quick product search and category filtering
- **Visual Indicators**: Color-coded stock levels and admin badges

## Project Structure

```
e-commerce-app
├── src
│   ├── index.ts
│   ├── app.ts
│   ├── config
│   │   └── database.ts
│   ├── models
│   │   ├── Product.ts
│   │   ├── Cart.ts
│   │   ├── Order.ts
│   │   └── Inventory.ts
│   ├── controllers
│   │   ├── productController.ts
│   │   ├── cartController.ts
│   │   ├── checkoutController.ts
│   │   └── inventoryController.ts
│   ├── routes
│   │   ├── productRoutes.ts
│   │   ├── cartRoutes.ts
│   │   ├── checkoutRoutes.ts
│   │   └── inventoryRoutes.ts
│   ├── services
│   │   ├── productService.ts
│   │   ├── cartService.ts
│   │   ├── orderService.ts
│   │   └── inventoryService.ts
│   ├── middleware
│   │   ├── errorHandler.ts
│   │   └── validation.ts
│   └── types
│       └── index.ts
├── public
│   ├── index.html
│   ├── css
│   │   └── styles.css
│   └── js
│       ├── catalog.js
│       ├── cart.js
│       └── checkout.js
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd e-commerce-app
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Set up the database configuration in `src/config/database.ts`.

## Usage

1. Start the application:
   ```
   npm start
   ```
2. Open your browser and navigate to `http://localhost:3000` to access the application.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.