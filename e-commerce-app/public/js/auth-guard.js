/**
 * Authentication Guard
 * Protects pages that require authentication
 * Redirects to login if not authenticated
 */

class AuthGuard {
    /**
     * Check if user is authenticated
     */
    static isAuthenticated() {
        const token = localStorage.getItem('authToken');
        const user = localStorage.getItem('user');
        return !!(token && user);
    }

    /**
     * Check if current user is admin
     */
    static isAdmin() {
        const user = this.getCurrentUser();
        return user && user.isAdmin === true;
    }

    /**
     * Get current user data
     */
    static getCurrentUser() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    /**
     * Protect the current page - redirect to login if not authenticated
     */
    static protectPage() {
        if (!this.isAuthenticated()) {
            // Store the current page to redirect back after login
            sessionStorage.setItem('redirectAfterLogin', window.location.href);
            window.location.href = '/login.html';
        }
    }

    /**
     * Protect admin-only pages - redirect to home if not admin
     */
    static protectAdminPage() {
        if (!this.isAuthenticated()) {
            sessionStorage.setItem('redirectAfterLogin', window.location.href);
            window.location.href = '/login.html';
            return;
        }
        
        if (!this.isAdmin()) {
            alert('⛔ Access Denied: Admin privileges required');
            window.location.href = '/index.html';
        }
    }

    /**
     * Redirect to home if already authenticated (for login/signup pages)
     */
    static redirectIfAuthenticated() {
        if (this.isAuthenticated()) {
            window.location.href = '/index.html';
        }
    }

    /**
     * Logout user
     */
    static logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        localStorage.removeItem('rememberMe');
        window.location.href = '/login.html';
    }

    /**
     * Update navigation menu based on authentication status
     */
    static updateNavigation() {
        const user = this.getCurrentUser();
        if (!user) return;

        // Find navigation element
        const nav = document.querySelector('nav ul');
        if (!nav) return;

        // Hide admin-only links for non-admin users
        if (!this.isAdmin()) {
            const adminLink = nav.querySelector('a[href="admin.html"]');
            const inventoryLink = nav.querySelector('a[href="inventory.html"]');
            if (adminLink && adminLink.parentElement) {
                adminLink.parentElement.style.display = 'none';
            }
            if (inventoryLink && inventoryLink.parentElement) {
                inventoryLink.parentElement.style.display = 'none';
            }
        }

        // Check if user menu already exists
        if (document.querySelector('.user-menu')) return;

        // Create user menu
        const userMenuItem = document.createElement('li');
        userMenuItem.className = 'user-menu';
        const adminBadge = this.isAdmin() ? '<span class="admin-badge">Admin</span>' : '';
        userMenuItem.innerHTML = `
            <a href="#" class="user-menu-toggle">
                👤 ${user.firstName || 'User'} ${adminBadge}
                <span class="dropdown-arrow">▼</span>
            </a>
            <div class="user-dropdown">
                <a href="#" class="dropdown-item" id="user-profile">My Profile</a>
                <a href="#" class="dropdown-item" id="user-logout">Logout</a>
            </div>
        `;

        // Add to navigation
        nav.appendChild(userMenuItem);

        // Add dropdown toggle functionality
        const toggle = userMenuItem.querySelector('.user-menu-toggle');
        const dropdown = userMenuItem.querySelector('.user-dropdown');

        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            dropdown.classList.toggle('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!userMenuItem.contains(e.target)) {
                dropdown.classList.remove('show');
            }
        });

        // Logout handler
        const logoutBtn = document.getElementById('user-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm('Are you sure you want to logout?')) {
                    this.logout();
                }
            });
        }

        // Profile handler (placeholder)
        const profileBtn = document.getElementById('user-profile');
        if (profileBtn) {
            profileBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'profile.html';
            });
        }
    }
}

// Auto-protect page on load if this script is included
// Pages can override this by calling AuthGuard.protectPage() explicitly
