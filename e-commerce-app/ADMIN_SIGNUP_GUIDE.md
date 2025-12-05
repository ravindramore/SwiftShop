# Admin Registration During Signup - Guide

## 🎉 New Feature: Admin Code Registration

Users can now register as administrators during the signup process by entering a secret admin code!

## How It Works

### For Users:
1. Go to the **Signup page** (`signup.html`)
2. Fill in all required fields (name, email, password, etc.)
3. **Optional**: Enter the secret admin code in the "Admin Code" field
4. If the code is correct → User becomes an admin immediately ✅
5. If no code or wrong code → User becomes a regular user

### For Developers:

#### Default Admin Code:
```
ADMIN2024
```

This is set by default in `src/index.ts` for development convenience.

#### For Production:
Set the `ADMIN_SECRET_CODE` environment variable:

**Windows PowerShell:**
```powershell
$env:ADMIN_SECRET_CODE="YourSecureCode123"
npx ts-node src/index.ts
```

**Linux/Mac:**
```bash
export ADMIN_SECRET_CODE="YourSecureCode123"
npm start
```

**Using .env file (recommended):**
```env
ADMIN_SECRET_CODE=YourSecureCode123
JWT_SECRET=your-jwt-secret-key
PORT=3000
```

## User Experience

### Signup Form - Regular User:
```
┌──────────────────────────────────────┐
│ Create Account                       │
├──────────────────────────────────────┤
│ First Name: [John        ]           │
│ Last Name:  [Doe         ]           │
│ Email:      [john@email.com]         │
│ Phone:      [123-456-7890] Optional  │
│ Password:   [••••••]                 │
│ Confirm:    [••••••]                 │
│                                      │
│ ┌────────────────────────────────┐  │
│ │ Admin Code (Optional) ℹ️       │  │
│ │ [Leave blank for regular user] │  │
│ │ Enter admin code (optional)    │  │
│ └────────────────────────────────┘  │
│                                      │
│ ☑ I agree to Terms & Conditions     │
│                                      │
│        [Create Account]              │
└──────────────────────────────────────┘
```

### Signup Form - Admin User:
```
┌──────────────────────────────────────┐
│ Create Account                       │
├──────────────────────────────────────┤
│ First Name: [Admin       ]           │
│ Last Name:  [User        ]           │
│ Email:      [admin@email.com]        │
│ Phone:      [123-456-7890] Optional  │
│ Password:   [••••••]                 │
│ Confirm:    [••••••]                 │
│                                      │
│ ┌────────────────────────────────┐  │
│ │ Admin Code (Optional) ℹ️       │  │
│ │ [ADMIN2024]  ✅               │  │
│ │ Enter admin code (optional)    │  │
│ └────────────────────────────────┘  │
│                                      │
│ ☑ I agree to Terms & Conditions     │
│                                      │
│        [Create Account]              │
└──────────────────────────────────────┘
```

**Result**: User immediately gets admin privileges!

## Implementation Details

### Frontend Changes:
1. **`public/signup.html`**: Added admin code input field with tooltip
2. **`public/js/auth.js`**: Captures and sends admin code to backend
3. **`public/css/styles.css`**: Styled admin code section with dashed border

### Backend Changes:
1. **`src/index.ts`**: Sets default admin code (`ADMIN2024`) if not in env
2. **`src/services/authService.ts`**: 
   - Accepts `adminCode` in registration
   - Validates code against `ADMIN_SECRET_CODE`
   - Sets `isAdmin = true` if code matches

### Code Flow:
```
User enters signup form
    ↓
Enters admin code (optional)
    ↓
Frontend sends: { ...userData, adminCode: "ADMIN2024" }
    ↓
Backend validates: adminCode === ADMIN_SECRET_CODE?
    ↓
    ├─ YES → Create user with isAdmin = true
    └─ NO  → Create user with isAdmin = false
    ↓
User logs in automatically
    ↓
Admin badge appears (if admin)
Admin/Inventory links visible (if admin)
```

## Security Considerations

### ✅ Secure Practices:
- Admin code is **not stored** in database
- Code is validated server-side only
- Input field uses `type="password"` to hide the code
- Code is compared using strict equality (`===`)
- Environment variable for production deployment

### ⚠️ Important Notes:
1. **Change the default code in production!**
2. Share the admin code securely (never in public repos)
3. Consider rotating the admin code periodically
4. Log admin account creations for audit purposes

### 🚀 Future Enhancements:
- Time-limited admin codes (expire after X days)
- One-time use admin codes
- Different codes for different admin levels
- Email verification required for admin accounts
- Two-factor authentication for admin users

## Testing

### Test Case 1: Register as Regular User
1. Go to signup page
2. Fill in all fields
3. **Leave admin code blank**
4. Submit form
5. ✅ Expected: User created, no admin badge, no admin links

### Test Case 2: Register as Admin (Correct Code)
1. Go to signup page
2. Fill in all fields
3. **Enter "ADMIN2024" in admin code field**
4. Submit form
5. ✅ Expected: User created with admin badge, admin links visible

### Test Case 3: Register with Wrong Code
1. Go to signup page
2. Fill in all fields
3. **Enter "WRONGCODE" in admin code field**
4. Submit form
5. ✅ Expected: User created as regular user (code ignored)

## Quick Start Instructions

### To Start the Server:

**Option 1: Direct Command (bypasses PowerShell policy)**
```powershell
# Open Command Prompt (cmd.exe) or Git Bash
cd "c:\Users\a594639\OneDrive - Worldline\Learnings\AI\VibeCoding\AgenticAIChallenge\e-commerce-app"
node_modules\.bin\ts-node src/index.ts
```

**Option 2: PowerShell (if policy allows)**
```powershell
cd "c:\Users\a594639\OneDrive - Worldline\Learnings\AI\VibeCoding\AgenticAIChallenge\e-commerce-app"
npm start
```

**Option 3: Fix PowerShell Execution Policy (Admin Required)**
```powershell
# Run PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
# Then run npm start normally
```

### Server Console Output:
```
⚠️  Using default admin code: ADMIN2024
⚠️  Set ADMIN_SECRET_CODE environment variable for production
Database synced successfully
🌱 Database seeded with 12 products
✅ Server is running on http://localhost:3000
```

## FAQ

**Q: What if I forget the admin code?**
A: Check `src/index.ts` for the default code, or check your environment variable.

**Q: Can I have multiple admin codes?**
A: Currently no, but you can extend the code to accept an array of valid codes.

**Q: Is the admin code visible in network requests?**
A: Yes, in the registration request body. Use HTTPS in production!

**Q: Can I promote existing users to admin?**
A: Yes, use the `npm run make-admin <email>` command or update the database directly.

**Q: What if someone guesses the admin code?**
A: Use a strong, long code in production. Consider adding rate limiting and logging.

**Q: Can admin users promote other users?**
A: Not yet - this is a planned feature for the admin management UI.

## Benefits

✅ **User-Friendly**: No need for command-line tools or database access  
✅ **Flexible**: Easy to create first admin or additional admins  
✅ **Secure**: Code validated server-side, not stored in database  
✅ **Convenient**: One-step registration process  
✅ **Auditable**: Can log admin account creations  

## Admin Capabilities After Signup

Once registered as admin, users can immediately:
- ✅ View and access **Admin Panel** (`/admin.html`)
- ✅ View and access **Inventory Management** (`/inventory.html`)
- ✅ Create, edit, and delete products
- ✅ Manage product inventory and stock levels
- ✅ See admin badge in navigation
- ✅ All regular user features (shop, cart, checkout, orders)

---

**Status**: ✅ Implemented  
**Date**: December 3, 2025  
**Version**: 1.1.0  
**Feature**: Admin Code Registration During Signup
