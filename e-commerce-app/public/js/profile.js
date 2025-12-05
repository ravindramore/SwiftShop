// Profile Manager
class ProfileManager {
    constructor() {
        this.user = null;
        this.editMode = false;
        this.originalData = {};
        this.init();
    }

    async init() {
        await this.loadUserProfile();
        this.setupEventListeners();
        this.setupTabs();
        this.updateCartBadge();
    }

    async loadUserProfile() {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                window.location.href = 'login.html';
                return;
            }

            const response = await fetch('http://localhost:3000/api/auth/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (result.success) {
                this.user = result.user;
                this.displayUserProfile();
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            console.error('Error loading profile:', error);
            this.showNotification('Failed to load profile. Please login again.', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        }
    }

    displayUserProfile() {
        // Fill personal information
        document.getElementById('firstName').value = this.user.firstName || '';
        document.getElementById('lastName').value = this.user.lastName || '';
        document.getElementById('email').value = this.user.email || '';
        document.getElementById('phone').value = this.user.phone || '';

        // Store original data for cancel functionality
        this.originalData = {
            firstName: this.user.firstName || '',
            lastName: this.user.lastName || '',
            phone: this.user.phone || ''
        };

        // Account information
        const accountType = document.getElementById('account-type');
        if (this.user.isAdmin) {
            accountType.innerHTML = '<span class="admin-badge">ADMIN</span>';
        } else {
            accountType.textContent = 'Regular User';
        }
        
        // Format member since date
        const createdAt = this.user.createdAt || new Date();
        document.getElementById('member-since').textContent = new Date(createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Show first 8 characters of user ID
        const userId = this.user.id || '';
        document.getElementById('user-id').textContent = userId.substring(0, 8) + '...';
        document.getElementById('user-id').title = userId; // Full ID on hover
    }

    setupEventListeners() {
        // Edit profile button
        document.getElementById('edit-profile-btn').addEventListener('click', () => {
            this.toggleEditMode(true);
        });

        // Cancel edit button
        document.getElementById('cancel-edit-btn').addEventListener('click', () => {
            this.cancelEdit();
        });

        // Profile form submit
        document.getElementById('profile-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.updateProfile();
        });

        // Password form submit
        document.getElementById('password-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.updatePassword();
        });
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;

                // Remove active class from all tabs
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                // Add active class to clicked tab
                btn.classList.add('active');
                document.getElementById(`${tabName}-tab`).classList.add('active');
            });
        });
    }

    toggleEditMode(enable) {
        this.editMode = enable;
        const inputs = document.querySelectorAll('#profile-form input:not(#email)');
        const formActions = document.getElementById('profile-form-actions');
        const editBtn = document.getElementById('edit-profile-btn');

        inputs.forEach(input => {
            input.disabled = !enable;
        });

        formActions.style.display = enable ? 'flex' : 'none';
        editBtn.style.display = enable ? 'none' : 'inline-block';
    }

    cancelEdit() {
        // Restore original data
        document.getElementById('firstName').value = this.originalData.firstName;
        document.getElementById('lastName').value = this.originalData.lastName;
        document.getElementById('phone').value = this.originalData.phone;
        
        this.toggleEditMode(false);
    }

    async updateProfile() {
        try {
            const firstName = document.getElementById('firstName').value.trim();
            const lastName = document.getElementById('lastName').value.trim();
            const phone = document.getElementById('phone').value.trim();

            if (!firstName || !lastName) {
                this.showNotification('First name and last name are required', 'error');
                return;
            }

            const token = localStorage.getItem('authToken');
            const response = await fetch('http://localhost:3000/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ firstName, lastName, phone })
            });

            const result = await response.json();

            if (result.success) {
                this.showNotification('✅ Profile updated successfully!', 'success');
                this.user = result.user;
                
                // Update stored user data
                const storedUser = JSON.parse(localStorage.getItem('user'));
                storedUser.firstName = firstName;
                storedUser.lastName = lastName;
                storedUser.phone = phone;
                localStorage.setItem('user', JSON.stringify(storedUser));
                
                // Update original data
                this.originalData = { firstName, lastName, phone };
                
                this.toggleEditMode(false);
                
                // Update navigation
                AuthGuard.updateNavigation();
            } else {
                this.showNotification('❌ ' + result.message, 'error');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            this.showNotification('Failed to update profile. Please try again.', 'error');
        }
    }

    async updatePassword() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            this.showNotification('All fields are required', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            this.showNotification('❌ New passwords do not match!', 'error');
            return;
        }

        if (newPassword.length < 6) {
            this.showNotification('❌ Password must be at least 6 characters long', 'error');
            return;
        }

        if (newPassword === currentPassword) {
            this.showNotification('❌ New password must be different from current password', 'error');
            return;
        }

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('http://localhost:3000/api/auth/change-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, newPassword })
            });

            const result = await response.json();

            if (result.success) {
                this.showNotification('✅ Password updated successfully!', 'success');
                document.getElementById('password-form').reset();
            } else {
                this.showNotification('❌ ' + result.message, 'error');
            }
        } catch (error) {
            console.error('Error updating password:', error);
            this.showNotification('Failed to update password. Please try again.', 'error');
        }
    }

    updateCartBadge() {
        try {
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            const cartBadge = document.getElementById('cart-count');
            if (cartBadge) {
                cartBadge.textContent = totalItems;
                cartBadge.style.display = totalItems > 0 ? 'inline-block' : 'none';
            }
        } catch (error) {
            console.error('Error updating cart badge:', error);
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification notification-${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 4000);
    }
}

// Initialize profile manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ProfileManager();
});
