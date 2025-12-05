// Inventory Management
class InventoryManager {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.lowStockThreshold = 10;
        this.init();
    }

    async init() {
        this.updateCartBadge();
        await this.loadProducts();
        await this.loadLowStockAlerts();
        this.setupEventListeners();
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

    setupEventListeners() {
        document.getElementById('stock-filter').addEventListener('change', () => this.applyFilters());
        document.getElementById('category-filter').addEventListener('change', () => this.applyFilters());
        document.getElementById('search-inventory').addEventListener('input', (e) => this.searchProducts(e.target.value));
        document.getElementById('update-stock-form').addEventListener('submit', (e) => this.handleStockUpdate(e));
    }

    async loadProducts() {
        try {
            const response = await fetch('http://localhost:3000/api/products');
            const result = await response.json();
            
            console.log('Inventory - Raw API response:', result);

            // Handle both response formats: direct array or {success: true, data: [...]}
            if (Array.isArray(result)) {
                this.products = result;
            } else if (result.success && result.data) {
                this.products = result.data;
            } else if (result.data) {
                this.products = result.data;
            } else {
                console.error('Unexpected response format:', result);
                this.products = [];
            }
            
            console.log('Inventory - Loaded products:', this.products.length);
            
            this.filteredProducts = [...this.products];
            this.populateCategoryFilter();
            this.calculateStats();
            this.renderInventoryTable();
        } catch (error) {
            console.error('Error loading products:', error);
            this.showError('Failed to load inventory data');
        }
    }

    async loadLowStockAlerts() {
        try {
            const response = await fetch(`http://localhost:3000/api/inventory/low-stock?threshold=${this.lowStockThreshold}`);
            const result = await response.json();

            if (result.success && result.data.length > 0) {
                this.renderLowStockAlerts(result.data);
            }
        } catch (error) {
            console.error('Error loading low stock alerts:', error);
        }
    }

    renderLowStockAlerts(alerts) {
        const alertsSection = document.getElementById('low-stock-alerts');
        const container = document.getElementById('alerts-container');

        if (alerts.length === 0) {
            alertsSection.style.display = 'none';
            return;
        }

        alertsSection.style.display = 'block';
        container.innerHTML = alerts.map(alert => `
            <div class="alert-card ${alert.severity}">
                <div class="alert-icon">${this.getAlertIcon(alert.severity)}</div>
                <div class="alert-content">
                    <h4>${alert.productName}</h4>
                    <p>${alert.message}</p>
                    <p class="alert-stock">Current Stock: <strong>${alert.currentStock}</strong></p>
                </div>
                <button class="btn btn-sm btn-primary" onclick="inventoryManager.openUpdateModal('${alert.productId}')">
                    Restock
                </button>
            </div>
        `).join('');
    }

    getAlertIcon(severity) {
        const icons = {
            'critical': '🚨',
            'warning': '⚠️',
            'info': 'ℹ️'
        };
        return icons[severity] || '⚠️';
    }

    populateCategoryFilter() {
        const categories = [...new Set(this.products.map(p => p.category))];
        const select = document.getElementById('category-filter');
        
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            select.appendChild(option);
        });
    }

    calculateStats() {
        const totalProducts = this.products.length;
        const lowStock = this.products.filter(p => p.stock > 0 && p.stock <= this.lowStockThreshold).length;
        const outOfStock = this.products.filter(p => p.stock === 0).length;
        const stockValue = this.products.reduce((sum, p) => sum + (p.price * p.stock), 0);

        document.getElementById('total-products').textContent = totalProducts;
        document.getElementById('low-stock-count').textContent = lowStock;
        document.getElementById('out-of-stock-count').textContent = outOfStock;
        document.getElementById('stock-value').textContent = `$${stockValue.toFixed(2)}`;
    }

    renderInventoryTable() {
        const tbody = document.getElementById('inventory-table-body');
        
        if (this.filteredProducts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="no-data">No products found</td></tr>';
            return;
        }

        tbody.innerHTML = this.filteredProducts.map(product => `
            <tr class="${this.getRowClass(product)}">
                <td>
                    <div class="product-cell">
                        <img src="${product.imageUrl}" alt="${product.name}" class="product-thumb">
                        <span>${product.name}</span>
                    </div>
                </td>
                <td>${product.category}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>
                    <span class="stock-badge ${this.getStockClass(product.stock)}">
                        ${product.stock}
                    </span>
                </td>
                <td>${this.getStatusBadge(product.stock)}</td>
                <td>$${(product.price * product.stock).toFixed(2)}</td>
                <td>
                    <button class="btn btn-sm btn-outline" onclick="inventoryManager.openUpdateModal('${product.id}')">
                        Update
                    </button>
                </td>
            </tr>
        `).join('');
    }

    getRowClass(product) {
        if (product.stock === 0) return 'out-of-stock-row';
        if (product.stock <= this.lowStockThreshold) return 'low-stock-row';
        return '';
    }

    getStockClass(stock) {
        if (stock === 0) return 'stock-out';
        if (stock <= this.lowStockThreshold) return 'stock-low';
        return 'stock-ok';
    }

    getStatusBadge(stock) {
        if (stock === 0) {
            return '<span class="status-badge status-out">Out of Stock</span>';
        } else if (stock <= this.lowStockThreshold) {
            return '<span class="status-badge status-low">Low Stock</span>';
        } else {
            return '<span class="status-badge status-ok">In Stock</span>';
        }
    }

    applyFilters() {
        const stockFilter = document.getElementById('stock-filter').value;
        const categoryFilter = document.getElementById('category-filter').value;

        this.filteredProducts = this.products.filter(product => {
            // Stock filter
            let stockMatch = true;
            if (stockFilter === 'low') {
                stockMatch = product.stock > 0 && product.stock <= this.lowStockThreshold;
            } else if (stockFilter === 'out') {
                stockMatch = product.stock === 0;
            } else if (stockFilter === 'available') {
                stockMatch = product.stock > this.lowStockThreshold;
            }

            // Category filter
            const categoryMatch = categoryFilter === 'all' || product.category === categoryFilter;

            return stockMatch && categoryMatch;
        });

        this.renderInventoryTable();
    }

    searchProducts(query) {
        const searchTerm = query.toLowerCase().trim();
        
        if (!searchTerm) {
            this.applyFilters();
            return;
        }

        this.filteredProducts = this.products.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );

        this.renderInventoryTable();
    }

    openUpdateModal(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        document.getElementById('update-product-id').value = product.id;
        document.getElementById('update-product-name').textContent = product.name;
        document.getElementById('current-stock').textContent = product.stock;
        document.getElementById('stock-amount').value = '';
        document.getElementById('stock-action').value = 'set';

        const modal = document.getElementById('update-stock-modal');
        modal.style.display = 'flex';
    }

    async handleStockUpdate(e) {
        e.preventDefault();

        const productId = document.getElementById('update-product-id').value;
        const action = document.getElementById('stock-action').value;
        const amount = parseInt(document.getElementById('stock-amount').value);

        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        let newStock;
        switch (action) {
            case 'set':
                newStock = amount;
                break;
            case 'add':
                newStock = product.stock + amount;
                break;
            case 'remove':
                newStock = Math.max(0, product.stock - amount);
                break;
            default:
                newStock = product.stock;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/inventory/${productId}/stock`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stock: newStock })
            });

            const result = await response.json();

            if (result.success) {
                this.showSuccess('Stock updated successfully!');
                await this.loadProducts();
                await this.loadLowStockAlerts();
                this.closeUpdateModal();
            } else {
                this.showError(result.message || 'Failed to update stock');
            }
        } catch (error) {
            console.error('Error updating stock:', error);
            this.showError('Failed to update stock');
        }
    }

    closeUpdateModal() {
        document.getElementById('update-stock-modal').style.display = 'none';
    }

    showSuccess(message) {
        alert('✅ ' + message);
    }

    showError(message) {
        alert('❌ ' + message);
    }
}

// Global functions for modal
function closeUpdateModal() {
    inventoryManager.closeUpdateModal();
}

// Initialize inventory manager
let inventoryManager;
document.addEventListener('DOMContentLoaded', () => {
    inventoryManager = new InventoryManager();
});
