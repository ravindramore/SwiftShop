// Currency Manager - Multi-currency support
class CurrencyManager {
    constructor() {
        this.currencies = {
            USD: { symbol: '$', name: 'US Dollar', rate: 1 },
            INR: { symbol: '₹', name: 'Indian Rupee', rate: 83.12 } // 1 USD = 83.12 INR (approximate)
        };
        
        this.currentCurrency = localStorage.getItem('selectedCurrency') || 'USD';
        this.init();
    }

    init() {
        // Set currency selector value if on page
        const selector = document.getElementById('currency-select');
        if (selector) {
            selector.value = this.currentCurrency;
            selector.addEventListener('change', (e) => this.changeCurrency(e.target.value));
        }
    }

    changeCurrency(currencyCode) {
        this.currentCurrency = currencyCode;
        localStorage.setItem('selectedCurrency', currencyCode);
        
        // Reload page to update all prices
        window.location.reload();
    }

    getCurrency() {
        return this.currentCurrency;
    }

    getCurrencyInfo() {
        return this.currencies[this.currentCurrency];
    }

    getSymbol() {
        return this.currencies[this.currentCurrency].symbol;
    }

    convert(priceInUSD) {
        const rate = this.currencies[this.currentCurrency].rate;
        return priceInUSD * rate;
    }

    format(priceInUSD) {
        const convertedPrice = this.convert(priceInUSD);
        const symbol = this.getSymbol();
        
        // Format based on currency
        if (this.currentCurrency === 'INR') {
            // Indian numbering system (e.g., ₹1,23,456.78)
            return `${symbol}${this.formatIndianNumber(convertedPrice)}`;
        } else {
            // Western numbering system (e.g., $1,234.56)
            return `${symbol}${convertedPrice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
        }
    }

    formatIndianNumber(num) {
        const [integer, decimal] = num.toFixed(2).split('.');
        
        // Indian numbering: last 3 digits, then groups of 2
        let lastThree = integer.substring(integer.length - 3);
        let otherNumbers = integer.substring(0, integer.length - 3);
        
        if (otherNumbers !== '') {
            lastThree = ',' + lastThree;
        }
        
        const formatted = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + lastThree;
        return `${formatted}.${decimal}`;
    }

    // Convert back to USD for API calls (prices are stored in USD)
    toUSD(priceInCurrentCurrency) {
        const rate = this.currencies[this.currentCurrency].rate;
        return priceInCurrentCurrency / rate;
    }

    // Get exchange rate info for display
    getRateInfo() {
        if (this.currentCurrency === 'USD') {
            return '';
        }
        const rate = this.currencies[this.currentCurrency].rate;
        return `(1 USD = ${this.getSymbol()}${rate.toFixed(2)})`;
    }
}

// Create global instance
const currencyManager = new CurrencyManager();
