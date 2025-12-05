/**
 * Admin Panel - Product Management
 * Handles CRUD operations for products
 */

class AdminPanel {
    constructor() {
        this.products = [];
        this.currentProductId = null;
        this.init();
    }

    init() {
        this.loadProducts();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Add Product Button
        document.getElementById('add-product-btn').addEventListener('click', () => {
            this.openAddModal();
        });

        // Search
        document.getElementById('admin-search').addEventListener('input', (e) => {
            this.filterProducts(e.target.value);
        });

        // Modal Close Buttons
        document.getElementById('close-modal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.closeModal();
        });

        // Form Submit
        document.getElementById('product-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        // Delete Modal
        document.getElementById('close-delete-modal').addEventListener('click', () => {
            this.closeDeleteModal();
        });

        document.getElementById('cancel-delete-btn').addEventListener('click', () => {
            this.closeDeleteModal();
        });

        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            this.confirmDelete();
        });

        // Close modal on outside click
        window.addEventListener('click', (e) => {
            const productModal = document.getElementById('product-modal');
            const deleteModal = document.getElementById('delete-modal');
            if (e.target === productModal) {
                this.closeModal();
            }
            if (e.target === deleteModal) {
                this.closeDeleteModal();
            }
        });
    }

    async loadProducts() {
        try {
            const response = await fetch('/api/products');
            if (!response.ok) throw new Error('Failed to load products');
            
            this.products = await response.json();
            this.renderProducts(this.products);
        } catch (error) {
            console.error('Error loading products:', error);
            this.showMessage('Failed to load products', 'error');
        }
    }

    renderProducts(products) {
        const tbody = document.getElementById('products-table-body');
        const emptyState = document.getElementById('empty-state');

        if (products.length === 0) {
            tbody.innerHTML = '';
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        tbody.innerHTML = products.map(product => `
            <tr data-product-id="${product.id}">
                <td>
                    <img src="${product.imageUrl}" alt="${product.name}" class="product-thumbnail">
                </td>
                <td>
                    <strong>${product.name}</strong>
                    ${product.featured ? '<span class="badge badge-featured">Featured</span>' : ''}
                </td>
                <td>${product.category}</td>
                <td>$${parseFloat(product.price).toFixed(2)}</td>
                <td>
                    <span class="stock-badge ${this.getStockClass(product.stock)}">
                        ${product.stock}
                    </span>
                </td>
                <td>
                    <span class="status-badge ${product.stock > 0 ? 'status-active' : 'status-inactive'}">
                        ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                    </span>
                </td>
                <td class="action-buttons">
                    <button class="btn-icon btn-edit" onclick="adminPanel.openEditModal('${product.id}')" title="Edit">
                        ✏️
                    </button>
                    <button class="btn-icon btn-delete" onclick="adminPanel.openDeleteModal('${product.id}', '${product.name.replace(/'/g, "\\'")}' )" title="Delete">
                        🗑️
                    </button>
                </td>
            </tr>
        `).join('');
    }

    getStockClass(stock) {
        if (stock === 0) return 'stock-out';
        if (stock < 10) return 'stock-low';
        return 'stock-good';
    }

    filterProducts(searchTerm) {
        const filtered = this.products.filter(product => 
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderProducts(filtered);
    }

    openAddModal() {
        document.getElementById('modal-title').textContent = 'Add New Product';
        document.getElementById('product-form').reset();
        document.getElementById('product-id').value = '';
        this.currentProductId = null;
        document.getElementById('product-modal').classList.add('show');
    }

    async openEditModal(productId) {
        try {
            const response = await fetch(`/api/products/${productId}`);
            if (!response.ok) throw new Error('Failed to load product');
            
            const product = await response.json();
            
            document.getElementById('modal-title').textContent = 'Edit Product';
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-stock').value = product.stock;
            document.getElementById('product-description').value = product.description;
            document.getElementById('product-image').value = product.imageUrl;
            document.getElementById('product-featured').checked = product.featured || false;
            
            this.currentProductId = productId;
            document.getElementById('product-modal').classList.add('show');
        } catch (error) {
            console.error('Error loading product:', error);
            this.showMessage('Failed to load product details', 'error');
        }
    }

    closeModal() {
        document.getElementById('product-modal').classList.remove('show');
        document.getElementById('product-form').reset();
        this.currentProductId = null;
        this.hideFormMessage();
    }

    async handleSubmit() {
        const formData = {
            name: document.getElementById('product-name').value,
            category: document.getElementById('product-category').value,
            price: parseFloat(document.getElementById('product-price').value),
            stock: parseInt(document.getElementById('product-stock').value),
            description: document.getElementById('product-description').value,
            imageUrl: document.getElementById('product-image').value,
            featured: document.getElementById('product-featured').checked
        };

        try {
            const isEdit = !!this.currentProductId;
            const url = isEdit 
                ? `/api/products/${this.currentProductId}`
                : '/api/products';
            
            const method = isEdit ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to save product');
            }

            const savedProduct = await response.json();
            
            this.showFormMessage(
                isEdit ? 'Product updated successfully!' : 'Product added successfully!',
                'success'
            );

            setTimeout(() => {
                this.closeModal();
                this.loadProducts();
            }, 1500);

        } catch (error) {
            console.error('Error saving product:', error);
            this.showFormMessage(error.message || 'Failed to save product', 'error');
        }
    }

    openDeleteModal(productId, productName) {
        this.currentProductId = productId;
        document.getElementById('delete-product-name').textContent = productName;
        document.getElementById('delete-modal').classList.add('show');
    }

    closeDeleteModal() {
        document.getElementById('delete-modal').classList.remove('show');
        this.currentProductId = null;
    }

    async confirmDelete() {
        if (!this.currentProductId) return;

        try {
            const response = await fetch(`/api/products/${this.currentProductId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to delete product');
            }

            this.closeDeleteModal();
            this.showMessage('Product deleted successfully!', 'success');
            this.loadProducts();

        } catch (error) {
            console.error('Error deleting product:', error);
            this.showMessage(error.message || 'Failed to delete product', 'error');
            this.closeDeleteModal();
        }
    }

    showMessage(message, type) {
        // Create a temporary alert at the top of the page
        const alert = document.createElement('div');
        alert.className = `alert alert-${type} alert-fixed`;
        alert.textContent = message;
        document.body.appendChild(alert);

        setTimeout(() => {
            alert.classList.add('show');
        }, 10);

        setTimeout(() => {
            alert.classList.remove('show');
            setTimeout(() => alert.remove(), 300);
        }, 3000);
    }

    showFormMessage(message, type) {
        const formMessage = document.getElementById('form-message');
        formMessage.textContent = message;
        formMessage.className = `alert alert-${type}`;
        formMessage.style.display = 'block';
    }

    hideFormMessage() {
        const formMessage = document.getElementById('form-message');
        formMessage.style.display = 'none';
    }
}

// Initialize admin panel
const adminPanel = new AdminPanel();
