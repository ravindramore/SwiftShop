// Checkout Flow Management
class CheckoutFlow {
    constructor() {
        this.cart = [];
        this.currentStep = 1;
        this.shippingAddress = null;
        this.paymentInfo = null;
        this.discountCode = null;
        this.discountAmount = 0;
        this.userId = this.getUserId();
        
        this.init();
    }

    getUserId() {
        let userId = localStorage.getItem('userId');
        if (!userId) {
            userId = 'user_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('userId', userId);
        }
        return userId;
    }

    init() {
        this.loadCart();
        this.updateCartBadge();
        this.displayCheckoutItems();
        this.updateOrderSummary();
        this.setupEventListeners();
        
        // Check if cart is empty
        if (this.cart.length === 0) {
            this.showEmptyCart();
        }
    }

    loadCart() {
        const cartData = localStorage.getItem('cart');
        this.cart = cartData ? JSON.parse(cartData) : [];
    }

    updateCartBadge() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const badge = document.getElementById('cart-count');
        if (badge) {
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
    }

    showEmptyCart() {
        const checkoutItems = document.getElementById('checkout-items');
        checkoutItems.innerHTML = `
            <div class="empty-state">
                <p>Your cart is empty</p>
                <a href="/" class="btn btn-primary">Start Shopping</a>
            </div>
        `;
    }

    displayCheckoutItems() {
        const container = document.getElementById('checkout-items');
        const summaryContainer = document.getElementById('summary-items');
        
        if (this.cart.length === 0) {
            container.innerHTML = '<p class="empty-message">Your cart is empty</p>';
            summaryContainer.innerHTML = '<p class="empty-message">No items</p>';
            return;
        }

        const itemsHTML = this.cart.map(item => `
            <div class="checkout-item">
                <img src="${item.imageUrl || '/images/placeholder.jpg'}" alt="${item.name}" class="checkout-item-image">
                <div class="checkout-item-details">
                    <h4>${item.name}</h4>
                    <p class="item-price">$${item.price.toFixed(2)} × ${item.quantity}</p>
                </div>
                <div class="checkout-item-total">
                    <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
                </div>
            </div>
        `).join('');

        container.innerHTML = itemsHTML;
        
        // Summary items (simplified)
        const summaryHTML = this.cart.map(item => `
            <div class="summary-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');
        
        summaryContainer.innerHTML = summaryHTML;
    }

    calculateTotals() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = this.discountAmount;
        const tax = (subtotal - discount) * 0.08;
        const shipping = subtotal >= 100 ? 0 : 10;
        const total = subtotal - discount + tax + shipping;

        return { subtotal, discount, tax, shipping, total };
    }

    updateOrderSummary() {
        const totals = this.calculateTotals();

        document.getElementById('summary-subtotal').textContent = `$${totals.subtotal.toFixed(2)}`;
        document.getElementById('summary-tax').textContent = `$${totals.tax.toFixed(2)}`;
        document.getElementById('summary-shipping').textContent = totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`;
        document.getElementById('summary-total').textContent = `$${totals.total.toFixed(2)}`;

        const discountRow = document.getElementById('discount-row');
        if (totals.discount > 0) {
            discountRow.style.display = 'flex';
            document.getElementById('summary-discount').textContent = `-$${totals.discount.toFixed(2)}`;
        } else {
            discountRow.style.display = 'none';
        }
    }

    setupEventListeners() {
        // Shipping form
        const shippingForm = document.getElementById('shipping-form');
        if (shippingForm) {
            shippingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleShippingSubmit(e);
            });
        }

        // Payment form
        const paymentForm = document.getElementById('payment-form');
        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handlePaymentSubmit(e);
            });
        }

        // Card number formatting
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\s/g, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
            });
        }

        // Expiry date formatting
        const expiryDate = document.getElementById('expiryDate');
        if (expiryDate) {
            expiryDate.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.slice(0, 2) + '/' + value.slice(2, 4);
                }
                e.target.value = value;
            });
        }

        // Payment method toggle
        const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
        paymentMethods.forEach(method => {
            method.addEventListener('change', (e) => {
                const cardDetails = document.getElementById('card-details');
                if (e.target.value === 'paypal') {
                    cardDetails.style.display = 'none';
                } else {
                    cardDetails.style.display = 'block';
                }
            });
        });
    }

    goToShipping() {
        if (this.cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        this.showStep(2);
    }

    goToCart() {
        this.showStep(1);
    }

    goToPayment() {
        this.showStep(3);
    }

    showStep(stepNumber) {
        const steps = document.querySelectorAll('.checkout-step');
        steps.forEach(step => step.classList.remove('active'));
        
        const targetStep = document.getElementById(`step-${
            stepNumber === 1 ? 'cart' : 
            stepNumber === 2 ? 'shipping' : 
            stepNumber === 3 ? 'payment' : 'confirmation'
        }`);
        
        if (targetStep) {
            targetStep.classList.add('active');
            this.currentStep = stepNumber;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    handleShippingSubmit(e) {
        const formData = new FormData(e.target);
        this.shippingAddress = {
            fullName: formData.get('fullName'),
            addressLine1: formData.get('addressLine1'),
            addressLine2: formData.get('addressLine2'),
            city: formData.get('city'),
            state: formData.get('state'),
            postalCode: formData.get('postalCode'),
            country: formData.get('country'),
            phone: formData.get('phone'),
        };
        
        this.goToPayment();
    }

    async applyDiscount() {
        const code = document.getElementById('discountCode').value.trim().toUpperCase();
        const messageEl = document.getElementById('discount-message');
        
        if (!code) {
            messageEl.textContent = 'Please enter a discount code';
            messageEl.className = 'discount-message error';
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/checkout/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: this.userId,
                    discountCode: code,
                    items: this.cart, // Send cart items with the request
                }),
            });

            const result = await response.json();
            
            if (result.success && result.data.discount > 0) {
                this.discountCode = code;
                this.discountAmount = result.data.discount;
                this.updateOrderSummary();
                
                messageEl.textContent = `✓ Discount applied: $${result.data.discount.toFixed(2)} off`;
                messageEl.className = 'discount-message success';
            } else {
                messageEl.textContent = result.data?.discountMessage || 'Invalid discount code';
                messageEl.className = 'discount-message error';
            }
        } catch (error) {
            console.error('Error applying discount:', error);
            messageEl.textContent = 'Error applying discount code';
            messageEl.className = 'discount-message error';
        }
    }

    async handlePaymentSubmit(e) {
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        try {
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
            
            this.paymentInfo = {
                method: paymentMethod,
                transactionId: 'TXN_' + Date.now(),
            };

            if (paymentMethod !== 'paypal') {
                const cardNumber = document.getElementById('cardNumber').value;
                this.paymentInfo.last4 = cardNumber.replace(/\s/g, '').slice(-4);
            }

            // Process checkout
            const response = await fetch('http://localhost:3000/api/checkout/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: this.userId,
                    items: this.cart, // Send cart items with the request
                    discountCode: this.discountCode,
                    shippingAddress: this.shippingAddress,
                    paymentInfo: this.paymentInfo,
                }),
            });

            const result = await response.json();

            if (result.success) {
                // Clear cart
                localStorage.removeItem('cart');
                this.cart = [];
                
                // Show confirmation
                this.showOrderConfirmation(result.data);
            } else {
                alert('Error: ' + result.message);
                submitBtn.disabled = false;
                submitBtn.textContent = 'Place Order';
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('An error occurred during checkout. Please try again.');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Place Order';
        }
    }

    showOrderConfirmation(order) {
        document.getElementById('order-id').textContent = order.orderId;
        document.getElementById('order-total').textContent = `$${order.total.toFixed(2)}`;
        document.getElementById('order-status').textContent = order.status;
        
        const receiptBtn = document.getElementById('view-receipt-btn');
        receiptBtn.href = `/api/orders/${order.orderId}/receipt`;
        
        this.showStep(4);
        this.updateCartBadge();
    }
}

// Initialize checkout flow
const checkoutFlow = new CheckoutFlow();