// Order History Management
class OrderHistory {
    constructor() {
        this.userId = this.getUserId();
        this.orders = [];
        this.init();
    }

    getUserId() {
        let userId = localStorage.getItem('userId');
        if (!userId) {
            userId = 'user-' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('userId', userId);
        }
        return userId;
    }

    async init() {
        this.updateCartBadge();
        await this.loadOrders();
    }

    updateCartBadge() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const badge = document.getElementById('cart-badge');
        if (badge) {
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
    }

    async loadOrders() {
        try {
            const response = await fetch(`http://localhost:3000/api/orders/history/${this.userId}`);
            const result = await response.json();

            if (result.success && result.data.length > 0) {
                this.orders = result.data;
                this.renderOrders();
            } else {
                this.showEmptyState();
            }
        } catch (error) {
            console.error('Error loading orders:', error);
            this.showEmptyState();
        }
    }

    renderOrders() {
        const container = document.getElementById('orders-container');
        const emptyState = document.getElementById('empty-state');

        if (this.orders.length === 0) {
            this.showEmptyState();
            return;
        }

        emptyState.style.display = 'none';
        container.innerHTML = this.orders.map(order => this.createOrderCard(order)).join('');

        // Add event listeners for view receipt buttons
        document.querySelectorAll('.view-receipt-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.dataset.orderId;
                this.viewReceipt(orderId);
            });
        });

        // Add event listeners for download receipt buttons
        document.querySelectorAll('.download-receipt-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.dataset.orderId;
                this.downloadReceipt(orderId);
            });
        });
    }

    createOrderCard(order) {
        const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const statusClass = this.getStatusClass(order.status);
        const statusIcon = this.getStatusIcon(order.status);

        const items = order.items || [];
        const itemsList = items.slice(0, 3).map(item => `
            <div class="order-item-preview">
                <span class="item-name">${item.productName || 'Product'}</span>
                <span class="item-quantity">x${item.quantity}</span>
            </div>
        `).join('');

        const moreItems = items.length > 3 ? `<div class="more-items">+${items.length - 3} more item(s)</div>` : '';

        return `
            <div class="order-card">
                <div class="order-header">
                    <div class="order-info">
                        <h3>Order #${order.orderId.slice(0, 8).toUpperCase()}</h3>
                        <p class="order-date">${orderDate}</p>
                    </div>
                    <div class="order-status">
                        <span class="status-badge ${statusClass}">
                            ${statusIcon} ${order.status}
                        </span>
                    </div>
                </div>

                <div class="order-body">
                    <div class="order-items">
                        <h4>Items (${items.length})</h4>
                        ${itemsList}
                        ${moreItems}
                    </div>

                    <div class="order-summary">
                        <div class="summary-row">
                            <span>Subtotal:</span>
                            <span>$${order.subtotal.toFixed(2)}</span>
                        </div>
                        ${order.discount > 0 ? `
                        <div class="summary-row discount">
                            <span>Discount:</span>
                            <span>-$${order.discount.toFixed(2)}</span>
                        </div>
                        ` : ''}
                        <div class="summary-row">
                            <span>Tax:</span>
                            <span>$${order.tax.toFixed(2)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Shipping:</span>
                            <span>${order.shipping > 0 ? '$' + order.shipping.toFixed(2) : 'FREE'}</span>
                        </div>
                        <div class="summary-row total">
                            <span>Total:</span>
                            <span>$${order.total.toFixed(2)}</span>
                        </div>
                    </div>

                    ${order.shippingAddress ? `
                    <div class="order-shipping">
                        <h4>Shipping Address</h4>
                        <p>
                            ${order.shippingAddress.fullName}<br>
                            ${order.shippingAddress.addressLine1}${order.shippingAddress.addressLine2 ? ', ' + order.shippingAddress.addressLine2 : ''}<br>
                            ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br>
                            ${order.shippingAddress.country}
                        </p>
                    </div>
                    ` : ''}
                </div>

                <div class="order-actions">
                    <button class="btn btn-secondary view-receipt-btn" data-order-id="${order.orderId}">
                        📄 View Receipt
                    </button>
                    <button class="btn btn-outline download-receipt-btn" data-order-id="${order.orderId}">
                        ⬇️ Download PDF
                    </button>
                </div>
            </div>
        `;
    }

    getStatusClass(status) {
        const statusMap = {
            'Pending': 'status-pending',
            'Paid': 'status-paid',
            'Shipped': 'status-shipped',
            'Delivered': 'status-delivered',
            'Cancelled': 'status-cancelled'
        };
        return statusMap[status] || 'status-pending';
    }

    getStatusIcon(status) {
        const iconMap = {
            'Pending': '⏳',
            'Paid': '✅',
            'Shipped': '🚚',
            'Delivered': '📦',
            'Cancelled': '❌'
        };
        return iconMap[status] || '⏳';
    }

    viewReceipt(orderId) {
        // Open receipt in new window
        window.open(`http://localhost:3000/api/orders/${orderId}/receipt`, '_blank');
    }

    downloadReceipt(orderId) {
        // Download PDF receipt
        window.location.href = `http://localhost:3000/api/orders/${orderId}/receipt?format=pdf`;
    }

    showEmptyState() {
        const container = document.getElementById('orders-container');
        const emptyState = document.getElementById('empty-state');
        container.innerHTML = '';
        emptyState.style.display = 'block';
    }
}

// Initialize order history when page loads
document.addEventListener('DOMContentLoaded', () => {
    new OrderHistory();
});
