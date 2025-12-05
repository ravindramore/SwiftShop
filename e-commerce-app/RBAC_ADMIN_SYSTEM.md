# Role-Based Access Control (RBAC) - Admin System

## Overview
The e-commerce application now has role-based access control to protect sensitive admin-only features. Regular users can shop, while admin users have additional privileges to manage products and inventory.

## User Roles

### Regular User (isAdmin = false)
**Access**:
- ✅ Product Catalog
- ✅ Shopping Cart
- ✅ Checkout
- ✅ Order History
- ❌ Inventory Management (Hidden)
- ❌ Admin Panel (Hidden)

### Admin User (isAdmin = true)
**Access**:
- ✅ All regular user features
- ✅ Inventory Management
- ✅ Admin Panel (Product Management)
- 🏷️ Displays "Admin" badge in navigation

## How It Works

### Database Schema
The `users` table has an `isAdmin` boolean field:
- Default: `false`
- Admins: `true`

### Frontend Protection
1. **Page Access Control** (`auth-guard.js`):
   - `protectPage()` - Requires authentication
   - `protectAdminPage()` - Requires authentication + admin role
   
2. **Navigation Updates**:
   - Admin and Inventory links are hidden for non-admin users
   - Admin users see an "Admin" badge next to their name
   
3. **Access Denied**:
   - Non-admin users trying to access admin pages get redirected with error message

### Backend Protection (Future Enhancement)
For production, you should add backend middleware:
```typescript
// src/middleware/adminMiddleware.ts
export const requireAdmin = (req, res, next) => {
    if (!req.user?.isAdmin) {
        return res.status(403).json({ 
            success: false, 
            message: 'Admin access required' 
        });
    }
    next();
};
```

## Making a User Admin

### Method 1: Direct Database Update (Recommended for First Admin)
1. **Using SQLite Browser**:
   ```sql
   UPDATE users 
   SET isAdmin = 1 
   WHERE email = 'admin@example.com';
   ```

2. **Using Node.js Script**:
   Create `src/utils/makeAdmin.ts`:
   ```typescript
   import UserModel from '../models/UserModel';
   import sequelize from '../config/database';

   async function makeAdmin(email: string) {
       await sequelize.sync();
       const user = await UserModel.findOne({ where: { email } });
       if (user) {
           user.isAdmin = true;
           await user.save();
           console.log(`✅ ${email} is now an admin`);
       } else {
           console.log(`❌ User ${email} not found`);
       }
       process.exit(0);
   }

   // Usage: ts-node src/utils/makeAdmin.ts
   makeAdmin('your-email@example.com');
   ```

### Method 2: During Registration (Development Only)
Temporarily modify `authService.ts` to create admin on first registration:
```typescript
// In authService.ts register method
const user = await UserModel.create({
    id: uuidv4(),
    email: data.email,
    password: hashedPassword,
    firstName: data.firstName,
    lastName: data.lastName,
    phone: data.phone,
    isAdmin: data.email === 'admin@example.com', // First user is admin
});
```

### Method 3: Admin Management Page (Future Feature)
Create a dedicated admin management page where existing admins can:
- Promote users to admin
- Revoke admin privileges
- View all users and their roles

## Testing Admin Access

### Test as Regular User:
1. Register a new account
2. Login
3. Notice: No "Inventory" or "Admin" links in navigation
4. Try to access `/inventory.html` directly → Redirected with "Access Denied"
5. Try to access `/admin.html` directly → Redirected with "Access Denied"

### Test as Admin User:
1. Make your account admin (see methods above)
2. Logout and login again
3. Notice: 
   - "Admin" badge appears next to your name
   - "Inventory" and "Admin" links are visible
4. Can access both pages freely

## Security Features

### Frontend Security:
- ✅ Navigation links hidden for non-admin users
- ✅ Direct URL access blocked with redirect
- ✅ User role stored in localStorage (read from JWT)
- ✅ Admin badge visual indicator

### Backend Security (To Add):
- ⚠️ Admin middleware for API routes (planned)
- ⚠️ JWT payload should include isAdmin flag (planned)
- ⚠️ Verify admin role on every admin API call (planned)

## Current Protected Pages

| Page | Protection Level | Accessible By |
|------|-----------------|---------------|
| `index.html` | Authentication Required | All authenticated users |
| `cart.html` | Authentication Required | All authenticated users |
| `checkout.html` | Authentication Required | All authenticated users |
| `orders.html` | Authentication Required | All authenticated users |
| `inventory.html` | **Admin Only** | Admin users only |
| `admin.html` | **Admin Only** | Admin users only |

## Quick Start: Create Your First Admin

**Option 1: Using SQLite Browser**
1. Download SQLite Browser
2. Open `database.sqlite`
3. Go to "Execute SQL" tab
4. Run:
   ```sql
   UPDATE users SET isAdmin = 1 WHERE email = 'your-email@example.com';
   ```
5. Logout and login again

**Option 2: Direct Database File**
```bash
# Navigate to project root
cd e-commerce-app

# Open SQLite
sqlite3 database.sqlite

# Update user
UPDATE users SET isAdmin = 1 WHERE email = 'your-email@example.com';

# Exit
.exit
```

## User Experience

### Regular User Login:
```
┌─────────────────────────────────────┐
│  🛍️ E-Commerce Store               │
│  Products  Cart  Orders   👤 John  │
└─────────────────────────────────────┘
```

### Admin User Login:
```
┌────────────────────────────────────────────────┐
│  🛍️ E-Commerce Store                          │
│  Products  Cart  Orders  Inventory  Admin     │
│                            👤 John [Admin]     │
└────────────────────────────────────────────────┘
```

## Future Enhancements

1. **Backend Admin Middleware**
   - Protect `/api/products` POST/PUT/DELETE routes
   - Protect `/api/inventory` routes
   - Verify JWT contains isAdmin flag

2. **Admin Management UI**
   - Page to manage user roles
   - Promote/demote admin privileges
   - View all users with their roles

3. **Audit Logging**
   - Log all admin actions
   - Track who modified what and when
   - Display audit trail in admin panel

4. **Multiple Admin Levels**
   - Super Admin (full access)
   - Manager (inventory only)
   - Support (read-only)

5. **Permission System**
   - Fine-grained permissions
   - Role-based permissions
   - Custom permission sets

---

**Status**: ✅ Implemented  
**Date**: December 3, 2025  
**Version**: 1.0.0
