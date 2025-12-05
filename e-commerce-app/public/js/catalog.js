const apiUrl = '/api/products';

// User ID for session (in real app, this would come from authentication)
const userId = 'user-' + Math.random().toString(36).substr(2, 9);

async function fetchProducts(filters = {}) {
    try {
        // Build query string from filters
        const queryParams = new URLSearchParams();
        if (filters.category) queryParams.append('category', filters.category);
        if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
        if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);
        if (filters.search) queryParams.append('search', filters.search);
        if (filters.sort) queryParams.append('sort', filters.sort);

        const url = queryParams.toString() ? `${apiUrl}?${queryParams}` : apiUrl;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const result = await response.json();
        
        // Handle both response formats: direct array or {success: true, data: [...]}
        if (Array.isArray(result)) {
            displayProducts(result);
        } else if (result.success && result.data) {
            displayProducts(result.data);
        } else if (result.data) {
            displayProducts(result.data);
        } else {
            console.error('Unexpected response format:', result);
            displayProducts([]);
        }
    } catch (error) {
        console.error('Error fetching products:', error);
        displayError('Failed to load products. Please try again later.');
    }
}

function displayProducts(products) {
    const productContainer = document.getElementById('product-list');
    productContainer.innerHTML = '';

    if (!products || products.length === 0) {
        productContainer.innerHTML = '<p class="no-products">No products found.</p>';
        return;
    }

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        const rating = product.rating || 0;
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.imageUrl || '/images/headphones.jpg'}" alt="${product.name}" onerror="this.src='/images/placeholder.jpg'">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-category">${product.category}</p>
                <p class="product-description">${product.description}</p>
                ${rating > 0 ? `
                <div class="product-rating">
                    ${'★'.repeat(Math.floor(rating))}${'☆'.repeat(5 - Math.floor(rating))}
                    <span>${rating.toFixed(1)}</span>
                </div>
                ` : ''}
                <p class="product-price">${currencyManager.format(parseFloat(product.price))}</p>
                <p class="product-stock ${product.stock < 10 ? 'low-stock' : ''}">
                    ${product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}
                </p>
                <button class="add-to-cart-btn" onclick="addToCart('${product.id}', '${product.name}', ${product.price}, ${product.stock})" 
                        ${product.stock === 0 ? 'disabled' : ''}>
                    ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        `;
        productContainer.appendChild(productCard);
    });
}

async function addToCart(productId, productName, price, stock) {
    try {
        // Get product details
        const product = {
            id: productId,
            name: productName,
            price: price,
            stock: stock
        };

        // Add to localStorage cart
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            if (existingItem.quantity < stock) {
                existingItem.quantity += 1;
                showNotification(`${productName} quantity updated in cart!`, 'success');
            } else {
                showNotification(`Cannot add more. Only ${stock} items available.`, 'error');
                return;
            }
        } else {
            cart.push({
                id: productId,
                name: productName,
                price: price,
                quantity: 1,
                stock: stock
            });
            showNotification(`${productName} added to cart!`, 'success');
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Failed to add to cart. Please try again.', 'error');
    }
}

async function updateCartCount() {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartBadge = document.getElementById('cart-count');
        if (cartBadge) {
            cartBadge.textContent = totalItems;
            cartBadge.style.display = totalItems > 0 ? 'inline' : 'none';
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

function displayError(message) {
    const productContainer = document.getElementById('product-list');
    productContainer.innerHTML = `<p class="error-message">${message}</p>`;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Search and filter functionality
function setupFilters() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const sortFilter = document.getElementById('sort-filter');
    const minPriceInput = document.getElementById('min-price');
    const maxPriceInput = document.getElementById('max-price');
    const applyFiltersBtn = document.getElementById('apply-filters');

    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            const filters = {
                search: searchInput?.value || '',
                category: categoryFilter?.value || '',
                sort: sortFilter?.value || '',
                minPrice: minPriceInput?.value || '',
                maxPrice: maxPriceInput?.value || ''
            };
            fetchProducts(filters);
        });
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                fetchProducts({ search: searchInput.value });
            }
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    updateCartCount();
    setupFilters();
});