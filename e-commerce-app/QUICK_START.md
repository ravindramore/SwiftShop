# 🚀 Quick Start Guide - Windows

## Starting the Server (Windows)

If you're seeing PowerShell execution policy errors, use one of these methods:

### Method 1: Using Command Prompt (Easiest) ✅
```cmd
cd "c:\Users\a594639\OneDrive - Worldline\Learnings\AI\VibeCoding\AgenticAIChallenge\e-commerce-app"
node_modules\.bin\ts-node src/index.ts
```

### Method 2: Using Git Bash
```bash
cd /c/Users/a594639/OneDrive\ -\ Worldline/Learnings/AI/VibeCoding/AgenticAIChallenge/e-commerce-app
npm start
```

### Method 3: Fix PowerShell Policy (One-time)
**Run PowerShell as Administrator**, then:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
After this, you can use `npm start` normally.

## Expected Console Output
```
⚠️  Using default admin code: ADMIN2024
⚠️  Set ADMIN_SECRET_CODE environment variable for production
Database synced successfully
🌱 Database seeded with 12 products
✅ Server is running on http://localhost:3000
```

## Testing the New Admin Signup Feature

### 1. Register as Admin User:
1. Open browser: `http://localhost:3000/signup.html`
2. Fill in your details:
   - First Name: `Admin`
   - Last Name: `User`
   - Email: `admin@test.com`
   - Password: `admin123`
   - **Admin Code: `ADMIN2024`** ⭐ (This is the secret!)
3. Click "Create Account"
4. ✅ You're now logged in as an admin!

### 2. Verify Admin Access:
- Look for the gold **[ADMIN]** badge next to your name
- You should see **Admin** and **Inventory** links in the navigation
- Click "Admin" → Full product management dashboard
- Click "Inventory" → Stock management interface

### 3. Register as Regular User:
1. Logout (click your name → Logout)
2. Go to signup again
3. Fill in details but **leave admin code blank**
4. Click "Create Account"
5. ✅ You're logged in as a regular user
6. Notice: No admin badge, no admin/inventory links

### 4. Test Access Control:
As a regular user, try to access admin pages directly:
- Navigate to: `http://localhost:3000/admin.html`
- ⛔ Result: "Access Denied: Admin privileges required" alert
- You'll be redirected to the home page

## Admin Code Information

**Default Code (Development):** `ADMIN2024`

**How to Change (Production):**
Set environment variable before starting:
```powershell
$env:ADMIN_SECRET_CODE="MySecretCode123"
node_modules\.bin\ts-node src/index.ts
```

## Available Pages

| Page | URL | Access Level |
|------|-----|-------------|
| Home/Catalog | `/index.html` | All users |
| Login | `/login.html` | Public |
| Signup | `/signup.html` | Public |
| Cart | `/cart.html` | Authenticated users |
| Checkout | `/checkout.html` | Authenticated users |
| Orders | `/orders.html` | Authenticated users |
| **Admin Panel** | `/admin.html` | **Admin only** |
| **Inventory** | `/inventory.html` | **Admin only** |

## Troubleshooting

### Server won't start?
- Make sure Node.js is installed: `node --version`
- Check if port 3000 is available
- Try using Command Prompt instead of PowerShell

### Can't access admin features?
- Make sure you entered the admin code during signup: `ADMIN2024`
- Logout and login again to refresh your session
- Check console for the admin code message on server start

### Forgot to enter admin code?
No problem! Use the make-admin command:
```cmd
cd e-commerce-app
node_modules\.bin\ts-node src/utils/makeAdmin.ts your-email@test.com
```

## What's New? 🎉

### Admin Code Registration
- **Before**: Had to manually update database or use CLI tool to create admins
- **Now**: Just enter `ADMIN2024` during signup to instantly become an admin!
- **Benefit**: Super convenient for setting up the first admin user

### Visual Design
- Admin code field has a special highlighted section
- Info tooltip (ℹ️) explains what the code is for
- Password field type hides the code from shoulder surfers

## Next Steps

1. ✅ **Start the server** using one of the methods above
2. ✅ **Create your admin account** with code `ADMIN2024`
3. ✅ **Explore the admin panel** - add/edit/delete products
4. ✅ **Test as regular user** - create another account without the code
5. ✅ **Try the full shopping flow** - browse, cart, checkout, view orders

## Need Help?

- See `ADMIN_SIGNUP_GUIDE.md` for detailed admin code documentation
- See `RBAC_ADMIN_SYSTEM.md` for role-based access control details
- See `README.md` for full project documentation

---

**Happy Shopping! 🛍️**
