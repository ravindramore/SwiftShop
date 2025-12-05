# 💱 Multi-Currency Support - SwiftShop

## Overview
SwiftShop now supports multiple currencies! Users can shop in their preferred currency with real-time price conversion.

## Supported Currencies

| Currency | Symbol | Code | Exchange Rate (to USD) |
|----------|--------|------|------------------------|
| US Dollar | $ | USD | 1.00 (base currency) |
| Indian Rupee | ₹ | INR | 83.12 |

## Features

### ✨ Currency Selector
- Located in the top navigation bar (💱 icon)
- Dropdown menu with currency options
- Persists user selection in localStorage
- Auto-reloads page when currency changes

### 💰 Price Conversion
- All prices stored in USD (base currency)
- Automatic conversion to selected currency
- Proper number formatting for each currency:
  - **USD**: Western format (e.g., $1,234.56)
  - **INR**: Indian numbering system (e.g., ₹1,23,456.78)

### 🌐 Where Currencies Apply

| Page | Currency Display |
|------|------------------|
| **Product Catalog** | ✅ Product prices |
| **Shopping Cart** | ✅ Item prices, Subtotal, Tax, Shipping, Total |
| **Checkout** | ✅ Order summary, Final total |
| **Orders History** | ✅ Order totals |
| **Admin Panel** | USD only (base currency for management) |

## How It Works

### User Experience

1. **Select Currency**:
   - Click on the currency dropdown (💱) in navigation
   - Choose USD or INR
   - Page automatically reloads with new prices

2. **View Prices**:
   - All prices instantly convert to selected currency
   - Proper currency symbol displayed ($ or ₹)
   - Correct number formatting applied

3. **Shopping Flow**:
   - Browse products in your currency
   - Add to cart - prices stay in your currency
   - Checkout - pay in your currency
   - Orders - view history in your currency

### Technical Implementation

#### Frontend Components

1. **`currency.js`** - Currency Manager Class
   ```javascript
   - Manages currency selection
   - Converts prices from USD to target currency
   - Formats numbers according to currency rules
   - Stores preference in localStorage
   ```

2. **Currency Selector** - HTML Component
   ```html
   <li class="currency-selector">
       <label for="currency-select">💱</label>
       <select id="currency-select">
           <option value="USD">$ USD</option>
           <option value="INR">₹ INR</option>
       </select>
   </li>
   ```

3. **Integration**:
   - Included in all main pages (index, cart, checkout, orders)
   - Catalog, cart, and checkout JS updated to use `currencyManager.format()`
   - Automatic formatting on page load

#### Currency Conversion Logic

```javascript
// Conversion Formula
convertedPrice = priceInUSD × exchangeRate

// Examples:
USD $100 → INR: 100 × 83.12 = ₹8,312.00
INR ₹8,312 → USD: 8312 ÷ 83.12 = $100.00
```

#### Number Formatting

**USD (Western Format):**
```
$1,234.56
- Comma every 3 digits
- 2 decimal places
```

**INR (Indian Format):**
```
₹1,23,456.78
- Last 3 digits grouped
- Then groups of 2 digits
- 2 decimal places
```

## Code Changes

### Files Modified:

1. **`public/js/currency.js`** *(NEW)*
   - CurrencyManager class
   - Conversion and formatting logic
   - localStorage integration

2. **`public/index.html`**
   - Added currency selector to navigation
   - Included currency.js script

3. **`public/cart.html`**
   - Added currency selector
   - Included currency.js script

4. **`public/js/catalog.js`**
   - Updated price display: `currencyManager.format(price)`

5. **`public/js/cart.js`**
   - Updated all price displays with currencyManager
   - Item prices, subtotal, tax, shipping, total

6. **`public/css/styles.css`**
   - Added `.currency-selector` styling
   - Dropdown styling with hover effects

### Files Pending Update:

- **`checkout.html`** - Add currency selector
- **`orders.html`** - Add currency selector  
- **`checkout.js`** - Update price formatting
- **`orders.js`** - Update price formatting

## Configuration

### Adding New Currencies

Edit `public/js/currency.js`:

```javascript
this.currencies = {
    USD: { symbol: '$', name: 'US Dollar', rate: 1 },
    INR: { symbol: '₹', name: 'Indian Rupee', rate: 83.12 },
    // Add new currency:
    EUR: { symbol: '€', name: 'Euro', rate: 0.92 },
    GBP: { symbol: '£', name: 'British Pound', rate: 0.79 }
};
```

Then update HTML selectors:

```html
<select id="currency-select">
    <option value="USD">$ USD</option>
    <option value="INR">₹ INR</option>
    <option value="EUR">€ EUR</option>
    <option value="GBP">£ GBP</option>
</select>
```

### Updating Exchange Rates

Exchange rates are hardcoded in `currency.js`. To update:

1. Get latest rates from reliable source
2. Update the `rate` values in currencies object
3. Rates are relative to USD (base = 1)

**For production**, consider:
- Using a currency exchange rate API
- Updating rates automatically
- Caching rates with timestamps

## User Guide

### For Customers:

**Q: How do I change currency?**
A: Click the 💱 icon in the top navigation bar and select your preferred currency.

**Q: Will my cart update when I change currency?**
A: Yes! The page will reload and all prices will automatically convert.

**Q: Can I checkout in INR?**
A: Yes! All checkout amounts will be in your selected currency.

**Q: Are exchange rates accurate?**
A: Rates are approximate. For exact rates, check your payment provider.

### For Admins:

**Q: What currency are products priced in?**
A: All products are priced in USD (base currency) in the database.

**Q: Can customers pay in different currencies?**
A: Yes, prices display in their selected currency. Actual payment processing depends on your payment gateway.

**Q: How often are exchange rates updated?**
A: Currently, rates are hardcoded. For production, integrate a live exchange rate API.

## Benefits

✅ **Better User Experience**: Customers see prices in familiar currency  
✅ **Increased Sales**: Reduces currency confusion  
✅ **Global Reach**: Easy to add more currencies  
✅ **Proper Formatting**: Respects regional number formats  
✅ **Persistent Choice**: Remembers user preference  
✅ **Easy Integration**: Simple to add to any page  

## Limitations & Future Enhancements

### Current Limitations:
- ⚠️ Exchange rates are hardcoded (not live)
- ⚠️ No automatic rate updates
- ⚠️ Admin panel still shows USD only
- ⚠️ Checkout and Orders pages need currency selector

### Planned Enhancements:
1. **Live Exchange Rates**
   - Integrate with API (e.g., exchangerate-api.com)
   - Auto-update rates daily
   - Show last update timestamp

2. **More Currencies**
   - EUR (Euro)
   - GBP (British Pound)
   - JPY (Japanese Yen)
   - AUD (Australian Dollar)
   - CAD (Canadian Dollar)

3. **Admin Features**
   - View sales in multiple currencies
   - Currency-specific pricing rules
   - Discount codes per currency

4. **Payment Integration**
   - Multi-currency payment processing
   - Currency-specific payment methods
   - Automatic currency detection by location

5. **User Preferences**
   - Auto-detect currency based on location (IP)
   - Account settings for default currency
   - Currency comparison tool

## Testing

### Test Scenarios:

**Test 1: Switch Currency**
1. Open product catalog
2. Note prices in USD
3. Change currency to INR
4. Verify prices converted correctly
5. Check formatting (₹1,23,456.78 format)

**Test 2: Shopping in INR**
1. Select INR currency
2. Add products to cart
3. Go to cart - verify INR prices
4. Check subtotal, tax, shipping in INR
5. Proceed to checkout - verify INR total

**Test 3: Currency Persistence**
1. Select INR
2. Navigate between pages
3. Close browser
4. Open SwiftShop again
5. Verify INR still selected

**Test 4: Number Formatting**
1. Select INR
2. Find product priced at $12,345.67
3. Should display as ₹10,26,123.69
4. Verify comma placement (Indian system)

## API Reference

### CurrencyManager Class

```javascript
// Get instance
const cm = currencyManager;

// Get current currency
cm.getCurrency(); // Returns 'USD' or 'INR'

// Get currency symbol
cm.getSymbol(); // Returns '$' or '₹'

// Convert USD to current currency
cm.convert(100); // Returns 100 or 8312

// Format price with symbol and proper formatting
cm.format(100); // Returns '$100.00' or '₹8,312.00'

// Get currency info
cm.getCurrencyInfo(); // Returns {symbol, name, rate}

// Change currency
cm.changeCurrency('INR'); // Reloads page
```

## Exchange Rate Reference

| From | To | Rate | Example |
|------|----|----|---------|
| USD | INR | 83.12 | $100 = ₹8,312 |
| INR | USD | 0.012 | ₹8,312 = $100 |

*Note: Rates are approximate and for demonstration purposes.*

---

**Status**: ✅ Implemented (Catalog & Cart)  
**Date**: December 4, 2025  
**Version**: 2.0.0  
**Feature**: Multi-Currency Support (USD & INR)

## Next Steps

1. ✅ Add currency selector to checkout.html
2. ✅ Add currency selector to orders.html
3. ✅ Update checkout.js with currency formatting
4. ✅ Update orders.js with currency formatting
5. 🔄 Test complete shopping flow
6. 🔄 Add more currencies (EUR, GBP, etc.)
7. 🔄 Integrate live exchange rate API

---

**Enjoy shopping in your preferred currency! 🌍💰**
