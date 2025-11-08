// User Management System
class UserManager {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('lathisun_users')) || [];
        this.init();
    }

    init() {
        this.checkLoginStatus();
        this.setupAuthEventListeners();
    }

    checkLoginStatus() {
        const savedUser = localStorage.getItem('lathisun_currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUIForLoggedInUser();
        }
    }

    setupAuthEventListeners() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Signup form
        document.getElementById('signupForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignup();
        });

        // Profile update form
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateProfile();
            });
        }
    }

    handleLogin() {
        const email = document.querySelector('#loginForm input[type="email"]').value;
        const password = document.querySelector('#loginForm input[type="password"]').value;

        const user = this.users.find(u => u.email === email && u.password === this.hashPassword(password));
        
        if (user) {
            this.currentUser = { ...user };
            localStorage.setItem('lathisun_currentUser', JSON.stringify(this.currentUser));
            this.updateUIForLoggedInUser();
            this.closeAuthModal();
            this.showNotification('Login successful!', 'success');
        } else {
            this.showNotification('Invalid email or password', 'error');
        }
    }

    handleSignup() {
        const name = document.querySelector('#signupForm input[type="text"]').value;
        const email = document.querySelectorAll('#signupForm input[type="email"]')[0].value;
        const password = document.querySelectorAll('#signupForm input[type="password"]')[0].value;
        const confirmPassword = document.querySelectorAll('#signupForm input[type="password"]')[1].value;
        const terms = document.getElementById('terms').checked;

        if (!terms) {
            this.showNotification('Please accept the Terms of Service', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        if (this.users.find(u => u.email === email)) {
            this.showNotification('Email already registered', 'error');
            return;
        }

        const newUser = {
            id: this.generateId(),
            name: name.trim(),
            email: email.toLowerCase(),
            password: this.hashPassword(password),
            address: {
                street: '',
                city: '',
                province: '',
                postalCode: '',
                country: 'South Africa'
            },
            phone: '',
            createdAt: new Date().toISOString(),
            orders: []
        };

        this.users.push(newUser);
        this.currentUser = { ...newUser };
        
        localStorage.setItem('lathisun_users', JSON.stringify(this.users));
        localStorage.setItem('lathisun_currentUser', JSON.stringify(this.currentUser));
        
        this.updateUIForLoggedInUser();
        this.closeAuthModal();
        this.showNotification('Account created successfully!', 'success');
    }

    updateProfile() {
        if (!this.currentUser) return;

        const formData = new FormData(document.getElementById('profileForm'));
        const updatedUser = {
            ...this.currentUser,
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: {
                street: formData.get('street'),
                city: formData.get('city'),
                province: formData.get('province'),
                postalCode: formData.get('postalCode'),
                country: formData.get('country')
            }
        };

        // Update in users array
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            // Keep the password and other sensitive data
            updatedUser.password = this.users[userIndex].password;
            updatedUser.orders = this.users[userIndex].orders;
            this.users[userIndex] = updatedUser;
        }

        // Update current user
        this.currentUser = updatedUser;

        localStorage.setItem('lathisun_users', JSON.stringify(this.users));
        localStorage.setItem('lathisun_currentUser', JSON.stringify(this.currentUser));

        this.showNotification('Profile updated successfully!', 'success');
        this.closeProfileModal();
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('lathisun_currentUser');
        this.updateUIForLoggedOutUser();
        this.showNotification('Logged out successfully', 'success');
    }

    updateUIForLoggedInUser() {
        // Update login button to show user profile
        const loginBtn = document.getElementById('loginBtn');
        loginBtn.innerHTML = `
            <div class="user-profile-header">
                <div class="user-avatar">${this.getUserInitials()}</div>
                <span class="user-name">${this.currentUser.name.split(' ')[0]}</span>
                <i class="fas fa-chevron-down"></i>
            </div>
        `;

        // Add user dropdown
        this.createUserDropdown();

        // Update auth modal to show profile
        this.updateAuthModalForProfile();
    }

    updateUIForLoggedOutUser() {
        const loginBtn = document.getElementById('loginBtn');
        loginBtn.innerHTML = '<i class="fas fa-user"></i> Login / Signup';
        
        // Remove user dropdown
        const existingDropdown = document.querySelector('.user-dropdown');
        if (existingDropdown) {
            existingDropdown.remove();
        }
    }

    createUserDropdown() {
        // Remove existing dropdown
        const existingDropdown = document.querySelector('.user-dropdown');
        if (existingDropdown) {
            existingDropdown.remove();
        }

        const dropdown = document.createElement('div');
        dropdown.className = 'user-dropdown';
        dropdown.innerHTML = `
            <div class="dropdown-item" onclick="userManager.openProfileModal()">
                <i class="fas fa-user"></i> My Profile
            </div>
            <div class="dropdown-item" onclick="userManager.viewOrders()">
                <i class="fas fa-shopping-bag"></i> My Orders
            </div>
            <div class="dropdown-divider"></div>
            <div class="dropdown-item" onclick="userManager.logout()">
                <i class="fas fa-sign-out-alt"></i> Logout
            </div>
        `;

        document.querySelector('.header-content').appendChild(dropdown);

        // Add click event to toggle dropdown
        document.getElementById('loginBtn').addEventListener('click', (e) => {
            if (this.currentUser) {
                e.stopPropagation();
                dropdown.classList.toggle('show');
            }
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            dropdown.classList.remove('show');
        });
    }

    updateAuthModalForProfile() {
        // Update the auth modal to show profile when user is logged in
        const authModal = document.getElementById('authModal');
        if (authModal.style.display === 'block' && this.currentUser) {
            this.openProfileModal();
        }
    }

    openProfileModal() {
        this.closeAuthModal();
        this.showProfileModal();
    }

    showProfileModal() {
        const modal = document.getElementById('profileModal');
        if (!modal) {
            this.createProfileModal();
        }
        document.getElementById('profileModal').style.display = 'block';
        this.populateProfileForm();
    }

    createProfileModal() {
        const modalHTML = `
            <div id="profileModal" class="auth-modal" style="display: none;">
                <div class="auth-modal-backdrop">
                    <div class="auth-modal-box">
                        <div class="auth-info">
                            <img src="assets/lathisun logo.jpg" alt="Lathisun Logo" class="auth-logo">
                            <h2>My Profile</h2>
                            <p>Manage your account information</p>
                            <ul>
                                <li><i class="fas fa-user-edit"></i> Update Personal Info</li>
                                <li><i class="fas fa-map-marker-alt"></i> Manage Address</li>
                                <li><i class="fas fa-shopping-bag"></i> View Order History</li>
                            </ul>
                        </div>
                        <div class="auth-form-section">
                            <button class="auth-close" onclick="userManager.closeProfileModal()">&times;</button>
                            <form id="profileForm" class="auth-form">
                                <h3 style="margin-bottom: 20px; color: #ff66a6;">Personal Information</h3>
                                
                                <label>Full Name</label>
                                <input type="text" name="name" placeholder="Enter your full name" required>
                                
                                <label>Email Address</label>
                                <input type="email" name="email" placeholder="Enter your email" required>
                                
                                <label>Phone Number</label>
                                <input type="tel" name="phone" placeholder="Enter your phone number">
                                
                                <h4 style="margin: 25px 0 15px 0; color: #ff66a6; border-bottom: 2px solid #ff66a6; padding-bottom: 5px;">Address Information</h4>
                                
                                <label>Street Address</label>
                                <input type="text" name="street" placeholder="Enter your street address">
                                
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                                    <div>
                                        <label>City</label>
                                        <input type="text" name="city" placeholder="City">
                                    </div>
                                    <div>
                                        <label>Province</label>
                                        <select name="province" style="width: 100%; padding: 10px; border: 1.5px solid #f5b6c4; border-radius: 8px;">
                                            <option value="">Select Province</option>
                                            <option value="Gauteng">Gauteng</option>
                                            <option value="Western Cape">Western Cape</option>
                                            <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                                            <option value="Eastern Cape">Eastern Cape</option>
                                            <option value="Free State">Free State</option>
                                            <option value="Limpopo">Limpopo</option>
                                            <option value="Mpumalanga">Mpumalanga</option>
                                            <option value="North West">North West</option>
                                            <option value="Northern Cape">Northern Cape</option>
                                        </select>
                                    </div>
                                </div>
                                
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                                    <div>
                                        <label>Postal Code</label>
                                        <input type="text" name="postalCode" placeholder="Postal Code">
                                    </div>
                                    <div>
                                        <label>Country</label>
                                        <input type="text" name="country" value="South Africa" readonly style="background-color: #f5f5f5;">
                                    </div>
                                </div>
                                
                                <button type="submit" class="auth-btn" style="margin-top: 20px;">Update Profile</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    populateProfileForm() {
        if (!this.currentUser) return;

        const form = document.getElementById('profileForm');
        form.querySelector('input[name="name"]').value = this.currentUser.name || '';
        form.querySelector('input[name="email"]').value = this.currentUser.email || '';
        form.querySelector('input[name="phone"]').value = this.currentUser.phone || '';
        form.querySelector('input[name="street"]').value = this.currentUser.address.street || '';
        form.querySelector('input[name="city"]').value = this.currentUser.address.city || '';
        form.querySelector('select[name="province"]').value = this.currentUser.address.province || '';
        form.querySelector('input[name="postalCode"]').value = this.currentUser.address.postalCode || '';
    }

    closeProfileModal() {
        const modal = document.getElementById('profileModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    closeAuthModal() {
        document.getElementById('authModal').style.display = 'none';
    }

    viewOrders() {
        // Implementation for order history
        this.showNotification('Order history feature coming soon!', 'info');
    }

    getUserInitials() {
        if (!this.currentUser || !this.currentUser.name) return 'U';
        return this.currentUser.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    hashPassword(password) {
        // Simple hash function for demonstration
        // In production, use a proper hashing library
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.user-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `user-notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">&times;</button>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Initialize User Manager
const userManager = new UserManager();

// Data storage and password configuration
const ADMIN_PASSWORD = "Lathisun123//@"; // Change this to your desired password
let isAdminAuthenticated = sessionStorage.getItem('lathisun_admin') === 'true';

// Flutterwave configuration
const FLUTTERWAVE_PUBLIC_KEY = "FLWPUBK_TEST-d6fba2af4458a2df82b02c28ee2307dc-X"; // Replace with your actual public key

// Initialize categories
let categories = JSON.parse(localStorage.getItem('lathisun_categories')) || [
    {
        id: 'bodysuits',
        name: 'Bodysuits',
        icon: 'fas fa-tshirt'
    },
    {
        id: 'sleepwear',
        name: 'Sleepwear',
        icon: 'fas fa-bed'
    },
    {
        id: 'socks-shoes',
        name: 'Socks & Shoes',
        icon: 'fas fa-socks'
    },
    {
        id: 'accessories',
        name: 'Accessories',
        icon: 'fas fa-mitten'
    }
];

let products = JSON.parse(localStorage.getItem('lathisun_products')) || [
    {
        id: 1,
        name: "Organic Cotton Bodysuit",
        price: 129.99,
        category: "bodysuits",
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='250' height='200' viewBox='0 0 250 200'><rect width='250' height='200' fill='%23f8f9fa'/><text x='125' y='100' font-family='Arial' font-size='18' fill='%23333' text-anchor='middle'>Baby Bodysuit</text></svg>",
        description: "Soft organic cotton bodysuit for babies",
        stock: 10,
        status: "available"
    },
    {
        id: 2,
        name: "Soft Sleep Pajamas",
        price: 159.99,
        category: "sleepwear",
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='250' height='200' viewBox='0 0 250 200'><rect width='250' height='200' fill='%23f8f9fa'/><text x='125' y='100' font-family='Arial' font-size='18' fill='%23333' text-anchor='middle'>Baby Pajamas</text></svg>",
        description: "Comfortable pajamas for a good night's sleep",
        stock: 5,
        status: "available"
    },
    {
        id: 3,
        name: "Warm Knit Booties",
        price: 89.99,
        category: "socks-shoes",
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='250' height='200' viewBox='0 0 250 200'><rect width='250' height='200' fill='%23f8f9fa'/><text x='125' y='100' font-family='Arial' font-size='18' fill='%23333' text-anchor='middle'>Baby Booties</text></svg>",
        description: "Warm and cozy booties for little feet",
        stock: 0,
        status: "out-of-stock"
    },
    {
        id: 4,
        name: "Sun Protection Hat",
        price: 79.99,
        category: "accessories",
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='250' height='200' viewBox='0 0 250 200'><rect width='250' height='200' fill='%23f8f5f5'/><text x='125' y='100' font-family='Arial' font-size='18' fill='%23333' text-anchor='middle'>Baby Hat</text></svg>",
        description: "Protective hat for sunny days",
        stock: 15,
        status: "available"
    },
    {
        id: 5,
        name: "Premium Baby Mittens",
        price: 49.99,
        category: "accessories",
        image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='250' height='200' viewBox='0 0 250 200'><rect width='250' height='200' fill='%23f8f9fa'/><text x='125' y='100' font-family='Arial' font-size='18' fill='%23333' text-anchor='middle'>Baby Mittens</text></svg>",
        description: "Soft mittens to protect baby's hands",
        stock: 8,
        status: "available"
    }
];

let orders = JSON.parse(localStorage.getItem('lathisun_orders')) || [];
let subscribers = JSON.parse(localStorage.getItem('lathisun_subscribers')) || [];
let cart = JSON.parse(localStorage.getItem('lathisun_cart')) || [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
    loadCategories();
    loadProducts();
    updateStats();
    setupEventListeners();
    initializeCharts();
    initializePaymentOptions();
    initializeCart();
});

// Category Management Functions - Updated for Full Responsiveness
function loadCategories() {
    // Load categories for admin dropdown
    const categorySelect = document.getElementById('productCategory');
    categorySelect.innerHTML = '<option value="">Select Category</option>';
    
    // Load categories for admin filter
    const adminFilter = document.getElementById('adminCategoryFilter');
    adminFilter.innerHTML = '<option value="all">All Categories</option>';
    
    // Load categories for client filter
    const clientFilter = document.getElementById('clientCategoryFilter');
    clientFilter.innerHTML = '';
    
    // Add "All Products" button first
    const allButton = document.createElement('button');
    allButton.className = 'category-filter-btn active';
    allButton.setAttribute('data-category', 'all');
    allButton.textContent = 'All Products';
    allButton.setAttribute('aria-label', 'Show all products');
    clientFilter.appendChild(allButton);
    
    categories.forEach(category => {
        // Add to product category select
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        categorySelect.appendChild(option);
        
        // Add to admin filter
        const adminOption = document.createElement('option');
        adminOption.value = category.id;
        adminOption.textContent = category.name;
        adminFilter.appendChild(adminOption);
        
        // Add to client filter
        const clientButton = document.createElement('button');
        clientButton.className = 'category-filter-btn';
        clientButton.setAttribute('data-category', category.id);
        clientButton.textContent = category.name;
        clientButton.setAttribute('aria-label', `Show ${category.name} products`);
        clientFilter.appendChild(clientButton);
    });
    
    // Load categories for client display
    loadCategoryGrid();
    
    // Load categories list for admin
    loadCategoriesList();
    
    // Setup event listeners for category navigation
    setupCategoryNavigation();
}

function loadCategoryGrid() {
    const categoryGrid = document.getElementById('categoryGrid');
    categoryGrid.innerHTML = '';
    
    // Add "All Categories" card
    const allCard = document.createElement('div');
    allCard.className = 'category-card active';
    allCard.setAttribute('data-category', 'all');
    allCard.setAttribute('tabindex', '0');
    allCard.setAttribute('role', 'button');
    allCard.setAttribute('aria-label', 'Show all products');
    allCard.innerHTML = `
        <i class="fas fa-th-large"></i>
        <h3>All Categories</h3>
    `;
    categoryGrid.appendChild(allCard);
    
    categories.forEach(category => {
        const categoryCard = document.createElement('div');
        categoryCard.className = 'category-card';
        categoryCard.setAttribute('data-category', category.id);
        categoryCard.setAttribute('tabindex', '0');
        categoryCard.setAttribute('role', 'button');
        categoryCard.setAttribute('aria-label', `Show ${category.name} products`);
        categoryCard.innerHTML = `
            <i class="${category.icon}"></i>
            <h3>${category.name}</h3>
        `;
        
        categoryGrid.appendChild(categoryCard);
    });
}

function setupCategoryNavigation() {
    // Setup category cards event listeners
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            handleCategorySelection(this.getAttribute('data-category'));
        });
        
        // Add keyboard navigation support
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCategorySelection(this.getAttribute('data-category'));
            }
        });
    });
    
    // Setup filter buttons event listeners
    const filterButtons = document.querySelectorAll('#clientCategoryFilter .category-filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            handleCategorySelection(this.getAttribute('data-category'));
        });
        
        // Add keyboard navigation support
        button.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCategorySelection(this.getAttribute('data-category'));
            }
        });
    });
}

function handleCategorySelection(categoryId) {
    // Update active states for category cards
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
        if (card.getAttribute('data-category') === categoryId) {
            card.classList.add('active');
        }
    });
    
    // Update active states for filter buttons
    document.querySelectorAll('#clientCategoryFilter .category-filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-category') === categoryId) {
            btn.classList.add('active');
        }
    });
    
    // Filter products
    filterProductsByCategory(categoryId);
    
    // Scroll to products section if not already visible (for mobile)
    if (window.innerWidth < 768) {
        const productsSection = document.getElementById('products');
        const rect = productsSection.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > window.innerHeight) {
            productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
    
    // Update URL hash for deep linking
    updateCategoryURL(categoryId);
}

function filterProductsByCategory(categoryId) {
    const productCards = document.querySelectorAll('.product-card');
    let visibleCount = 0;
    
    productCards.forEach(card => {
        const productId = card.querySelector('.add-to-cart-btn').getAttribute('data-id');
        const product = products.find(p => p.id == productId);
        
        if (categoryId === 'all' || !categoryId || product.category === categoryId) {
            card.style.display = 'block';
            card.setAttribute('aria-hidden', 'false');
            visibleCount++;
            
            // Add animation for appearing products
            card.style.animation = 'fadeInUp 0.5s ease forwards';
        } else {
            card.style.display = 'none';
            card.setAttribute('aria-hidden', 'true');
        }
    });
    
    // Show message if no products found
    showNoProductsMessage(visibleCount === 0, categoryId);
    
    // Update product count for screen readers
    updateProductCountAnnouncement(visibleCount, categoryId);
}

function showNoProductsMessage(show, categoryId) {
    // Remove existing message
    const existingMessage = document.querySelector('.no-products-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    if (show) {
        const productGrid = document.getElementById('productGrid');
        const message = document.createElement('div');
        message.className = 'no-products-message';
        message.style.cssText = `
            grid-column: 1 / -1;
            text-align: center;
            padding: 40px 20px;
            background: #f8f9fa;
            border-radius: 12px;
            margin: 20px 0;
        `;
        
        const category = categories.find(c => c.id === categoryId);
        const categoryName = category ? category.name : 'this category';
        
        message.innerHTML = `
            <i class="fas fa-search" style="font-size: 3rem; color: var(--gray); margin-bottom: 15px;"></i>
            <h3 style="color: var(--dark); margin-bottom: 10px;">No Products Found</h3>
            <p style="color: var(--gray);">We couldn't find any products in ${categoryName}. Please check back later or browse other categories.</p>
            <button class="hero-btn" onclick="handleCategorySelection('all')" style="margin-top: 15px;">
                View All Products
            </button>
        `;
        
        productGrid.appendChild(message);
    }
}

function updateProductCountAnnouncement(count, categoryId) {
    // Remove existing announcement
    const existingAnnouncement = document.querySelector('.product-count-announcement');
    if (existingAnnouncement) {
        existingAnnouncement.remove();
    }
    
    const category = categoryId === 'all' ? 'all categories' : 
                    categories.find(c => c.id === categoryId)?.name || 'this category';
    
    const announcement = document.createElement('div');
    announcement.className = 'product-count-announcement';
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.cssText = `
        position: absolute;
        left: -10000px;
        width: 1px;
        height: 1px;
        overflow: hidden;
    `;
    
    announcement.textContent = `Showing ${count} products from ${category}`;
    document.body.appendChild(announcement);
}

function updateCategoryURL(categoryId) {
    if (categoryId && categoryId !== 'all') {
        const category = categories.find(c => c.id === categoryId);
        if (category) {
            history.replaceState(null, '', `#${categoryId}`);
            document.title = `${category.name} - Lathisun Baby Clothes`;
        }
    } else {
        history.replaceState(null, '', window.location.pathname);
        document.title = 'Lathisun Baby Clothes';
    }
}

// Initialize category from URL on page load
function initializeCategoryFromURL() {
    const hash = window.location.hash.substring(1);
    if (hash && categories.find(c => c.id === hash)) {
        // Small delay to ensure everything is loaded
        setTimeout(() => {
            handleCategorySelection(hash);
        }, 100);
    }
}

// Enhanced category management for admin
function loadCategoriesList() {
    const categoriesList = document.getElementById('categoriesList');
    if (!categoriesList) return;
    
    categoriesList.innerHTML = '';
    
    if (categories.length === 0) {
        categoriesList.innerHTML = `
            <div style="text-align: center; padding: 20px; color: var(--gray);">
                <i class="fas fa-folder-open" style="font-size: 2rem; margin-bottom: 10px;"></i>
                <p>No categories created yet. Add your first category above.</p>
            </div>
        `;
        return;
    }
    
    categories.forEach(category => {
        const categoryItem = document.createElement('div');
        categoryItem.className = 'category-item';
        categoryItem.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 15px;
            border: 1px solid var(--light-gray);
            border-radius: 8px;
            margin-bottom: 10px;
            background: white;
            transition: all 0.3s ease;
        `;
        
        categoryItem.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
                <i class="${category.icon}" style="font-size: 1.2rem; color: var(--primary); width: 20px; text-align: center;"></i>
                <div>
                    <strong style="display: block; margin-bottom: 2px;">${category.name}</strong>
                    <small style="color: var(--gray); font-size: 0.8rem;">ID: ${category.id}</small>
                </div>
            </div>
            <div style="display: flex; gap: 8px;">
                <button class="btn btn-warning btn-small" onclick="editCategory('${category.id}')" aria-label="Edit ${category.name}">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger btn-small" onclick="deleteCategory('${category.id}')" aria-label="Delete ${category.name}">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        
        // Add hover effect
        categoryItem.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
        });
        
        categoryItem.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'none';
        });
        
        categoriesList.appendChild(categoryItem);
    });
}

function addCategory(name, icon) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    if (!name || !icon) {
        userManager.showNotification('Please fill in both category name and icon!', 'error');
        return;
    }
    
    const newCategory = {
        id: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        name: name.trim(),
        icon: icon.trim()
    };
    
    // Check if category already exists
    if (categories.find(c => c.id === newCategory.id)) {
        userManager.showNotification('Category already exists!', 'error');
        return;
    }
    
    categories.push(newCategory);
    localStorage.setItem('lathisun_categories', JSON.stringify(categories));
    
    loadCategories();
    userManager.showNotification('Category added successfully!', 'success');
}

function editCategory(categoryId) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    const category = categories.find(c => c.id === categoryId);
    if (category) {
        const newName = prompt('Enter new category name:', category.name);
        if (!newName) return;
        
        const newIcon = prompt('Enter new icon class (Font Awesome):', category.icon);
        if (!newIcon) return;
        
        // Check if new name would create duplicate ID
        const newId = newName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        if (newId !== categoryId && categories.find(c => c.id === newId)) {
            userManager.showNotification('Category name would create a duplicate!', 'error');
            return;
        }
        
        // Update category
        category.name = newName.trim();
        category.icon = newIcon.trim();
        
        // Update ID if name changed significantly
        if (newId !== categoryId) {
            category.id = newId;
            
            // Update products that use this category
            products.forEach(product => {
                if (product.category === categoryId) {
                    product.category = newId;
                }
            });
            localStorage.setItem('lathisun_products', JSON.stringify(products));
        }
        
        localStorage.setItem('lathisun_categories', JSON.stringify(categories));
        loadCategories();
        loadProducts();
        userManager.showNotification('Category updated successfully!', 'success');
    }
}

function deleteCategory(categoryId) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    if (categoryId === 'all') {
        userManager.showNotification('Cannot delete the "All" category!', 'error');
        return;
    }
    
    // Check if any products are using this category
    const productsInCategory = products.filter(p => p.category === categoryId);
    if (productsInCategory.length > 0) {
        if (!confirm(`This category has ${productsInCategory.length} product(s). Deleting it will remove the category from these products. Continue?`)) {
            return;
        }
        
        // Remove category from products
        products.forEach(product => {
            if (product.category === categoryId) {
                product.category = '';
            }
        });
        localStorage.setItem('lathisun_products', JSON.stringify(products));
    }
    
    categories = categories.filter(c => c.id !== categoryId);
    localStorage.setItem('lathisun_categories', JSON.stringify(categories));
    
    loadCategories();
    loadProducts();
    userManager.showNotification('Category deleted successfully!', 'success');
}

// Add CSS animations for category interactions
function addCategoryStyles() {
    if (!document.querySelector('#category-styles')) {
        const style = document.createElement('style');
        style.id = 'category-styles';
        style.textContent = `
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .category-card {
                transition: all 0.3s ease;
                cursor: pointer;
            }
            
            .category-card:hover {
                transform: translateY(-5px) scale(1.02);
            }
            
            .category-card:active {
                transform: translateY(-2px) scale(1.01);
            }
            
            .category-card:focus {
                outline: 2px solid var(--primary);
                outline-offset: 2px;
            }
            
            .category-filter-btn {
                transition: all 0.3s ease;
            }
            
            .category-filter-btn:focus {
                outline: 2px solid var(--primary);
                outline-offset: 2px;
            }
            
            .product-card {
                animation: fadeInUp 0.5s ease forwards;
            }
            
            @media (max-width: 768px) {
                .category-grid {
                    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
                    gap: 12px;
                }
                
                .category-card {
                    padding: 20px 15px;
                }
                
                .category-card i {
                    font-size: 2rem;
                }
                
                .category-card h3 {
                    font-size: 0.9rem;
                }
                
                .category-filter {
                    overflow-x: auto;
                    padding-bottom: 10px;
                }
                
                .category-filter::-webkit-scrollbar {
                    height: 4px;
                }
                
                .category-filter::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 2px;
                }
                
                .category-filter::-webkit-scrollbar-thumb {
                    background: var(--primary);
                    border-radius: 2px;
                }
            }
            
            @media (max-width: 480px) {
                .category-grid {
                    grid-template-columns: repeat(2, 1fr);
                }
                
                .category-card {
                    padding: 15px 10px;
                }
                
                .category-card i {
                    font-size: 1.8rem;
                }
                
                .category-card h3 {
                    font-size: 0.8rem;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Update the DOMContentLoaded event listener to include category initialization
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
    addCategoryStyles(); // Add category-specific styles
    loadCategories();
    loadProducts();
    updateStats();
    setupEventListeners();
    initializeCharts();
    initializePaymentOptions();
    initializeCart();
    initializeCategoryFromURL(); // Initialize category from URL hash
});

// Add resize listener for better mobile experience
window.addEventListener('resize', function() {
    // Re-calculate any responsive layouts if needed
    if (window.innerWidth < 768) {
        document.querySelectorAll('.category-card').forEach(card => {
            card.style.minHeight = '120px';
        });
    } else {
        document.querySelectorAll('.category-card').forEach(card => {
            card.style.minHeight = '';
        });
    }
});

// Cart functionality
function initializeCart() {
    const cartToggle = document.getElementById("cart-toggle");
    const sidebarCart = document.getElementById("sidebar-cart");
    const closeCart = document.querySelector(".close-cart");
    const cartItemsContainer = document.querySelector(".cart-items");
    const cartCount = document.querySelector(".cart-count");
    const cartTotal = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("checkout-btn");

    // Load cart from localStorage
    updateCartUI();

    // Toggle cart
    cartToggle.addEventListener("click", () => sidebarCart.classList.add("open"));
    closeCart.addEventListener("click", () => sidebarCart.classList.remove("open"));

    // Close cart when clicking outside
    document.addEventListener("click", (e) => {
        if (!sidebarCart.contains(e.target) && !cartToggle.contains(e.target)) {
            sidebarCart.classList.remove("open");
        }
    });

    // Checkout button
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        // Calculate total price
        const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Combine product names into one description
        const productNames = cart.map(item => `${item.name} (Qty: ${item.quantity})`).join(", ");

        // Create a single "cart order" object
        const cartOrder = {
            id: Date.now(),
            name: "Cart Order",
            price: totalAmount,
            image: cart[0].img,
            description: productNames,
        };

        // Open the existing payment modal with cart data
        openPaymentModal(cartOrder);
    });
}

function updateCartUI() {
    const cartItemsContainer = document.querySelector(".cart-items");
    const cartCount = document.querySelector(".cart-count");
    const cartTotal = document.getElementById("cart-total");
    
    cartItemsContainer.innerHTML = "";
    let total = 0;
    let itemCount = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;
        itemCount += item.quantity;

        const div = document.createElement("div");
        div.classList.add("cart-item");
        div.innerHTML = `
            <img src="${item.img}" alt="${item.name}">
            <div class="item-info">
                <p class="item-name">${item.name}</p>
                <p class="item-price">R${(item.price * item.quantity).toFixed(2)}</p>
                <p class="item-qty">Qty: ${item.quantity}</p>
            </div>
            <button class="remove-item" data-index="${index}">&times;</button>
        `;
        cartItemsContainer.appendChild(div);
    });

    // Add event listeners for remove buttons
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            cart.splice(index, 1);
            localStorage.setItem('lathisun_cart', JSON.stringify(cart));
            updateCartUI();
        });
    });

    cartCount.textContent = itemCount;
    cartTotal.textContent = `R${total.toFixed(2)}`;
    localStorage.setItem('lathisun_cart', JSON.stringify(cart));
}

// Enhanced Admin Panel Functionality with Password Protection
function initializeAdminPanel() {
    const adminToggle = document.getElementById('adminToggle');
    const adminPanel = document.getElementById('adminPanel');
    const adminClose = document.getElementById('adminClose');
    const adminTabs = document.querySelectorAll('.admin-tab');
    const loginModal = document.getElementById('adminLoginModal');
    const loginBtn = document.getElementById('adminLoginBtn');
    const cancelBtn = document.getElementById('adminLoginCancel');
    const passwordInput = document.getElementById('adminPassword');
    const loginError = document.getElementById('loginError');

    // Admin toggle click handler
    adminToggle.addEventListener('click', function() {
        if (isAdminAuthenticated) {
            // Already authenticated, open panel directly
            adminPanel.classList.add('open');
        } else {
            // Show login modal
            loginModal.style.display = 'flex';
            passwordInput.focus();
        }
    });

    // Login button handler
    loginBtn.addEventListener('click', function() {
        const password = passwordInput.value.trim();
        
        if (password === ADMIN_PASSWORD) {
            // Successful login
            isAdminAuthenticated = true;
            sessionStorage.setItem('lathisun_admin', 'true');
            loginModal.style.display = 'none';
            adminPanel.classList.add('open');
            passwordInput.value = '';
            loginError.style.display = 'none';
        } else {
            // Failed login
            loginError.style.display = 'block';
            passwordInput.focus();
            passwordInput.select();
        }
    });

    // Cancel button handler
    cancelBtn.addEventListener('click', function() {
        loginModal.style.display = 'none';
        passwordInput.value = '';
        loginError.style.display = 'none';
    });

    // Enter key support for password field
    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            loginBtn.click();
        }
    });

    // Close admin panel
    adminClose.addEventListener('click', function() {
        adminPanel.classList.remove('open');
    });

    // Admin tabs functionality (only if authenticated)
    adminTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            if (!isAdminAuthenticated) {
                adminPanel.classList.remove('open');
                loginModal.style.display = 'flex';
                return;
            }
            
            const tabId = this.getAttribute('data-tab');
            
            // Update active tab
            adminTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding content
            document.querySelectorAll('.admin-tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Load data for specific tabs
            if (tabId === 'products') {
                loadProductsTable();
                loadCategories();
            } else if (tabId === 'orders') {
                loadOrdersTable();
            } else if (tabId === 'newsletter') {
                loadSubscribersTable();
            }
        });
    });

    // Auto-logout after 2 hours (security feature)
    setTimeout(() => {
        if (isAdminAuthenticated) {
            isAdminAuthenticated = false;
            sessionStorage.removeItem('lathisun_admin');
            adminPanel.classList.remove('open');
            alert('Admin session expired. Please login again.');
        }
    }, 5 * 60 * 1000); // 2 hours
}

// Initialize payment options
function initializePaymentOptions() {
    const paymentOptionBtns = document.querySelectorAll('.payment-option-btn');
    
    paymentOptionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            paymentOptionBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const paymentMethod = this.getAttribute('data-payment-method');
            
            // Show corresponding form
            document.querySelectorAll('.payment-method-form').forEach(form => {
                form.style.display = 'none';
            });
            
            if (paymentMethod === 'card') {
                document.getElementById('card-payment-form').style.display = 'block';
            } else if (paymentMethod === 'bank') {
                document.getElementById('bank-transfer-form').style.display = 'block';
            }
        });
    });
}

// Product Management
function loadProducts() {
    const productGrid = document.getElementById('productGrid');
    productGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        
        let badge = '';
        if (product.status === 'out-of-stock') {
            badge = '<div class="product-badge badge-out">Out of Stock</div>';
        } else if (product.status === 'coming-soon') {
            badge = '<div class="product-badge badge-new">Coming Soon</div>';
        } else if (product.stock < 5) {
            badge = '<div class="product-badge badge-sale">Low Stock</div>';
        }

        productCard.innerHTML = `
            ${badge}
            <div class="product-img">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">R${product.price.toFixed(2)}</div>
                <div class="product-actions">
                    <div class="quantity-selector">
                        <button class="decrease-qty" ${product.status !== 'available' ? 'disabled' : ''}>−</button>
                        <input type="number" class="quantity-input" value="1" min="1" max="${product.stock}">
                        <button class="increase-qty" ${product.status !== 'available' ? 'disabled' : ''}>+</button>
                    </div>
                    <button 
                        class="add-to-cart-btn" 
                        data-id="${product.id}"
                        data-name="${product.name}" 
                        data-price="${product.price}" 
                        data-img="${product.image}"
                        ${product.status !== 'available' || product.stock === 0 ? 'disabled' : ''}>
                        ${product.status !== 'available' || product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        `;

        // Add event listeners for quantity buttons and add to cart
        const addToCartBtn = productCard.querySelector('.add-to-cart-btn');
        const decreaseBtn = productCard.querySelector('.decrease-qty');
        const increaseBtn = productCard.querySelector('.increase-qty');
        const quantityInput = productCard.querySelector('.quantity-input');

        if (addToCartBtn && !addToCartBtn.disabled) {
            addToCartBtn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                const name = this.getAttribute('data-name');
                const price = parseFloat(this.getAttribute('data-price'));
                const img = this.getAttribute('data-img');
                const quantity = parseInt(quantityInput.value) || 1;

                // Check if product already in cart
                const existingItem = cart.find(item => item.id === id);
                if (existingItem) {
                    existingItem.quantity += quantity;
                } else {
                    cart.push({ id, name, price, img, quantity });
                }
                
                updateCartUI();
                userManager.showNotification(`${name} added to cart!`, 'success');
            });
        }

        if (decreaseBtn && increaseBtn && quantityInput) {
            decreaseBtn.addEventListener('click', () => {
                let val = parseInt(quantityInput.value) || 1;
                if (val > 1) quantityInput.value = val - 1;
            });
            
            increaseBtn.addEventListener('click', () => {
                let val = parseInt(quantityInput.value) || 1;
                if (val < parseInt(quantityInput.max)) quantityInput.value = val + 1;
            });
        }

        productGrid.appendChild(productCard);
    });
    
    // Setup category filter buttons
    setupCategoryFilters();
}

function setupCategoryFilters() {
    const filterButtons = document.querySelectorAll('#clientCategoryFilter .category-filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            const category = this.getAttribute('data-category');
            filterProductsByCategory(category);
            
            // Update category cards
            document.querySelectorAll('.category-card').forEach(card => {
                card.classList.remove('active');
                if (category === 'all' || card.getAttribute('data-category') === category) {
                    card.classList.add('active');
                }
            });
        });
    });
}

function loadProductsTable() {
    const tableBody = document.getElementById('productsTableBody');
    tableBody.innerHTML = '';

    products.forEach(product => {
        const row = document.createElement('tr');
        
        let statusClass = '';
        if (product.status === 'available') statusClass = 'status-completed';
        else if (product.status === 'out-of-stock') statusClass = 'status-cancelled';
        else if (product.status === 'coming-soon') statusClass = 'status-pending';

        row.innerHTML = `
            <td>${product.name}</td>
            <td>R${product.price.toFixed(2)}</td>
            <td>${getCategoryName(product.category)}</td>
            <td>${product.stock}</td>
            <td><span class="status-badge ${statusClass}">${product.status}</span></td>
            <td>
                <button class="btn btn-warning btn-small" onclick="editProduct(${product.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteProduct(${product.id})">Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Setup admin category filter
    const adminFilter = document.getElementById('adminCategoryFilter');
    adminFilter.addEventListener('change', function() {
        const category = this.value;
        filterAdminProductsByCategory(category);
    });
}

function getCategoryName(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Uncategorized';
}

function filterAdminProductsByCategory(categoryId) {
    const rows = document.querySelectorAll('#productsTableBody tr');
    
    rows.forEach(row => {
        if (categoryId === 'all') {
            row.style.display = '';
        } else {
            const categoryCell = row.cells[2].textContent;
            const category = categories.find(c => c.name === categoryCell);
            if (category && category.id === categoryId) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        }
    });
}

function openPaymentModal(product) {
    const modal = document.getElementById('payment-modal');
    
    // Pre-fill product information for both forms
    document.getElementById('product').value = product.name;
    document.getElementById('amount').value = product.price.toFixed(2);
    document.getElementById('bank_product').value = product.name;
    document.getElementById('bank_amount').value = product.price.toFixed(2);
    
    modal.style.display = 'flex';
    
    // Close modal when clicking the X or outside
    document.getElementById('payment-close').onclick = function() {
        modal.style.display = 'none';
        // Reset forms when closing
        document.getElementById('payment-form').reset();
        document.getElementById('bank-transfer-payment-form').reset();
        document.getElementById('upload-status').textContent = '';
        document.getElementById('bank-upload-status').textContent = '';
    };
    
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
            // Reset forms when closing
            document.getElementById('payment-form').reset();
            document.getElementById('bank-transfer-payment-form').reset();
            document.getElementById('upload-status').textContent = '';
            document.getElementById('bank-upload-status').textContent = '';
        }
    };

    // Set up Flutterwave payment
    document.getElementById('pay-with-card').onclick = function() {
        initiateFlutterwavePayment(product);
    };

    // Set up bank transfer form submission
    document.getElementById('bank-transfer-payment-form').onsubmit = async function(e) {
        e.preventDefault();
        
        const statusDiv = document.getElementById('bank-upload-status');
        const submitBtn = this.querySelector('.hero-btn');
        
        // Set loading state
        statusDiv.innerHTML = 'Submitting order details...';
        statusDiv.style.color = 'var(--primary)';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        
        try {
            // Prepare form data for Formspree
            const formData = new FormData(this);
            
            // Add additional data for Formspree
            formData.append('_subject', `New Bank Transfer Order - ${product.name}`);
            formData.append('_replyto', document.getElementById('bank_email').value);
            formData.append('_format', 'plain');
            
            // Submit to Formspree
            const response = await fetch('https://formspree.io/f/xwprljke', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                statusDiv.innerHTML = `
                    ✅ Order details submitted successfully!<br>
                    <small style="margin-top: 8px; display: block;">
                        <strong>Important:</strong> Please email your payment proof screenshot to:<br>
                        <strong>lelethunogemane7@gmail.com</strong><br>
                        with your reference number: <strong>${document.getElementById('payment_reference').value}</strong>
                    </small>
                `;
                statusDiv.style.color = 'var(--success)';
                
                setTimeout(() => {
                    modal.style.display = 'none';
                    statusDiv.textContent = '';
                    
                    // Create a new order
                    const newOrder = {
                        id: Date.now(),
                        customer: document.getElementById('bank_name').value,
                        email: document.getElementById('bank_email').value,
                        product: product.name,
                        amount: product.price,
                        status: 'pending',
                        date: new Date().toLocaleDateString(),
                        paymentReference: document.getElementById('payment_reference').value,
                        bankName: document.getElementById('bank_bank_name').value,
                        transactionDate: document.getElementById('transaction_date').value,
                        paymentMethod: 'bank_transfer'
                    };
                    
                    orders.push(newOrder);
                    localStorage.setItem('lathisun_orders', JSON.stringify(orders));
                    updateStats();
                    
                    // Clear the cart after successful order submission
                    cart = [];
                    updateCartUI();
                    localStorage.removeItem("lathisun_cart");
                    
                    // Reset form and button
                    this.reset();
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Submit Proof';
                    
                    // Show success notification
                    userManager.showNotification('Order submitted! Please remember to email your payment proof screenshot to lelethunogemane7@gmail.com', 'success');
                }, 5000);
            } else {
                throw new Error('Form submission failed');
            }
            
        } catch (error) {
            console.error('Error submitting form:', error);
            statusDiv.innerHTML = '❌ Failed to submit order details. Please try again or contact support.';
            statusDiv.style.color = 'var(--danger)';
            
            // Reset button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Proof';
            
            // Provide alternative contact method
            setTimeout(() => {
                statusDiv.innerHTML = 'If problems persist, please email us directly at: lelethunogemane7@gmail.com';
            }, 3000);
        }
    };
}

// Flutterwave Payment Integration
function initiateFlutterwavePayment(product) {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    
    if (!name || !email || !phone) {
        alert('Please fill in all required fields before proceeding with payment.');
        return;
    }

    const statusDiv = document.getElementById('upload-status');
    statusDiv.innerHTML = 'Initializing payment...';
    statusDiv.style.color = 'var(--primary)';

    // Generate unique transaction reference
    const txRef = "LATHISUN_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);

    FlutterwaveCheckout({
        public_key: FLUTTERWAVE_PUBLIC_KEY,
        tx_ref: txRef,
        amount: product.price,
        currency: "ZAR", // South African Rand
        payment_options: "card, mobilemoney, ussd",
        customer: {
            email: email,
            phone_number: phone,
            name: name,
        },
        customizations: {
            title: "Lathisun Baby Clothes",
            description: `Payment for ${product.name}`,
            logo: "assets/lathisun logo.jpg",
        },
        callback: function (data) {
            // Payment successful
            statusDiv.innerHTML = '✅ Payment successful! Processing your order...';
            statusDiv.style.color = 'var(--success)';
            
            // Create a new order
            const newOrder = {
                id: Date.now(),
                customer: name,
                email: email,
                product: product.name,
                amount: product.price,
                status: 'completed',
                date: new Date().toLocaleDateString(),
                paymentReference: data.transaction_id || txRef,
                flutterwaveRef: data.flw_ref,
                paymentMethod: 'card',
                transactionId: data.transaction_id
            };
            
            orders.push(newOrder);
            localStorage.setItem('lathisun_orders', JSON.stringify(orders));
            updateStats();
            
            // Clear the cart after successful payment
            cart = [];
            updateCartUI();
            localStorage.removeItem("lathisun_cart");

            setTimeout(() => {
                document.getElementById('payment-modal').style.display = 'none';
                statusDiv.textContent = '';
                document.getElementById('payment-form').reset();
                
                userManager.showNotification(`Payment successful! Thank you for your order. Your transaction ID: ${data.transaction_id}`, 'success');
            }, 2000);
        },
        onclose: function() {
            // Payment modal closed
            statusDiv.innerHTML = 'Payment was cancelled. You can try again.';
            statusDiv.style.color = 'var(--warning)';
            
            setTimeout(() => {
                statusDiv.textContent = '';
            }, 3000);
        }
    });
}

// Form handling for admin forms
function setupEventListeners() {
    // Add product form
    document.getElementById('addProductForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!isAdminAuthenticated) {
            alert('Please login as admin to perform this action.');
            return;
        }
        
        const newProduct = {
            id: Date.now(),
            name: document.getElementById('productName').value,
            price: parseFloat(document.getElementById('productPrice').value),
            category: document.getElementById('productCategory').value,
            image: document.getElementById('productImage').value,
            description: document.getElementById('productDescription').value,
            stock: parseInt(document.getElementById('productStock').value),
            status: document.getElementById('productStatus').value
        };
        
        products.push(newProduct);
        localStorage.setItem('lathisun_products', JSON.stringify(products));
        
        loadProducts();
        loadProductsTable();
        updateStats();
        this.reset();
        
        userManager.showNotification('Product added successfully!', 'success');
    });

    // Add category form
    document.getElementById('addCategoryForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!isAdminAuthenticated) {
            alert('Please login as admin to perform this action.');
            return;
        }
        
        const name = document.getElementById('categoryName').value;
        const icon = document.getElementById('categoryIcon').value;
        
        addCategory(name, icon);
        this.reset();
    });

    // Hero content form
    document.getElementById('heroContentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!isAdminAuthenticated) {
            alert('Please login as admin to perform this action.');
            return;
        }
        
        const heroTitle = document.getElementById('heroTitle').value;
        const heroDescription = document.getElementById('heroDescription').value;
        
        document.getElementById('heroTitle').textContent = heroTitle;
        document.getElementById('heroDescription').textContent = heroDescription;
        
        userManager.showNotification('Hero content updated successfully!', 'success');
    });

    // Newsletter content form
    document.getElementById('newsletterContentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!isAdminAuthenticated) {
            alert('Please login as admin to perform this action.');
            return;
        }
        
        const newsletterTitle = document.getElementById('newsletterTitle').value;
        const newsletterDescription = document.getElementById('newsletterDescription').value;
        
        document.getElementById('newsletterTitle').textContent = newsletterTitle;
        document.getElementById('newsletterDescription').textContent = newsletterDescription;
        
        userManager.showNotification('Newsletter content updated successfully!', 'success');
    });

    // Send newsletter form
    document.getElementById('sendNewsletterForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!isAdminAuthenticated) {
            alert('Please login as admin to perform this action.');
            return;
        }
        
        // In a real application, this would send emails to subscribers
        userManager.showNotification('Newsletter sent to all subscribers!', 'success');
        this.reset();
    });

    // Subscribe form
    document.getElementById('subscribeForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = this.querySelector('input[type="email"]').value;
        
        if (!subscribers.includes(email)) {
            subscribers.push(email);
            localStorage.setItem('lathisun_subscribers', JSON.stringify(subscribers));
        }
        
        userManager.showNotification('Thank you for subscribing to our newsletter!', 'success');
        this.reset();
    });

    // Shop Now button
    document.getElementById('shopNowBtn').addEventListener('click', function() {
        document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    });

    // Login Modal Logic
    const loginBtn = document.getElementById('loginBtn');
    const authModal = document.getElementById('authModal');
    const authClose = document.getElementById('authClose');
    const loginTab = document.getElementById('loginTab');
    const signupTab = document.getElementById('signupTab');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    loginBtn.addEventListener('click', (e) => {
        if (!userManager.currentUser) {
            authModal.style.display = 'block';
        }
    });

    authClose.addEventListener('click', () => {
        authModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            authModal.style.display = 'none';
        }
    });

    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
    });

    signupTab.addEventListener('click', () => {
        signupTab.classList.add('active');
        loginTab.classList.remove('active');
        signupForm.style.display = 'block';
        loginForm.style.display = 'none';
    });

    // Terms of Service modal
    const termsModal = document.getElementById("termsModal");
    const openTerms = document.getElementById("openTerms");
    const closeTerms = document.querySelector(".close-terms");

    openTerms.addEventListener("click", () => {
        termsModal.style.display = "flex";
    });

    closeTerms.addEventListener("click", () => {
        termsModal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
        if (e.target === termsModal) {
            termsModal.style.display = "none";
        }
    });
}

// Stats and Analytics
function updateStats() {
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('totalOrders').textContent = orders.length;
    
    const pendingOrders = orders.filter(order => order.status === 'pending').length;
    document.getElementById('pendingOrders').textContent = pendingOrders;
    
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
    document.getElementById('totalRevenue').textContent = `R${totalRevenue.toFixed(2)}`;
}

function loadOrdersTable() {
    const tableBody = document.getElementById('ordersTableBody');
    tableBody.innerHTML = '';

    orders.forEach(order => {
        const row = document.createElement('tr');
        
        let statusClass = '';
        if (order.status === 'pending') statusClass = 'status-pending';
        else if (order.status === 'processing') statusClass = 'status-processing';
        else if (order.status === 'completed') statusClass = 'status-completed';
        else if (order.status === 'cancelled') statusClass = 'status-cancelled';

        row.innerHTML = `
            <td>#${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.product}</td>
            <td>R${order.amount.toFixed(2)}</td>
            <td><span class="status-badge ${statusClass}">${order.status}</span></td>
            <td>${order.date}</td>
            <td>
                <button class="btn btn-success btn-small" onclick="updateOrderStatus(${order.id}, 'completed')">Complete</button>
                <button class="btn btn-warning btn-small" onclick="updateOrderStatus(${order.id}, 'processing')">Process</button>
                <button class="btn btn-danger btn-small" onclick="updateOrderStatus(${order.id}, 'cancelled')">Cancel</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

function loadSubscribersTable() {
    const tableBody = document.getElementById('subscribersTableBody');
    tableBody.innerHTML = '';

    subscribers.forEach(subscriber => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${subscriber}</td>
            <td>${new Date().toLocaleDateString()}</td>
        `;
        tableBody.appendChild(row);
    });
}

function initializeCharts() {
    // Most Popular Products Chart
    const popularCtx = document.getElementById('popularProductsChart').getContext('2d');
    const popularChart = new Chart(popularCtx, {
        type: 'bar',
        data: {
            labels: products.map(p => p.name),
            datasets: [{
                label: 'Popularity',
                data: products.map(p => Math.floor(Math.random() * 100) + 1), // Mock data
                backgroundColor: 'rgba(255, 126, 185, 0.7)',
                borderColor: 'rgba(255, 126, 185, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Sales by Category Chart
    const salesCtx = document.getElementById('salesByCategoryChart').getContext('2d');
    const salesChart = new Chart(salesCtx, {
        type: 'pie',
        data: {
            labels: categories.map(c => c.name),
            datasets: [{
                data: categories.map(() => Math.floor(Math.random() * 100) + 1), // Mock data
                backgroundColor: [
                    'rgba(255, 126, 185, 0.7)',
                    'rgba(126, 196, 255, 0.7)',
                    'rgba(255, 209, 102, 0.7)',
                    'rgba(40, 167, 69, 0.7)',
                    'rgba(108, 117, 125, 0.7)',
                    'rgba(220, 53, 69, 0.7)'
                ],
                borderColor: [
                    'rgba(255, 126, 185, 1)',
                    'rgba(126, 196, 255, 1)',
                    'rgba(255, 209, 102, 1)',
                    'rgba(40, 167, 69, 1)',
                    'rgba(108, 117, 125, 1)',
                    'rgba(220, 53, 69, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true
        }
    });

    // Order Status Chart
    const orderCtx = document.getElementById('orderStatusChart').getContext('2d');
    const orderChart = new Chart(orderCtx, {
        type: 'doughnut',
        data: {
            labels: ['Pending', 'Processing', 'Completed', 'Cancelled'],
            datasets: [{
                data: [
                    orders.filter(o => o.status === 'pending').length,
                    orders.filter(o => o.status === 'processing').length,
                    orders.filter(o => o.status === 'completed').length,
                    orders.filter(o => o.status === 'cancelled').length
                ],
                backgroundColor: [
                    'rgba(255, 193, 7, 0.7)',
                    'rgba(126, 196, 255, 0.7)',
                    'rgba(40, 167, 69, 0.7)',
                    'rgba(220, 53, 69, 0.7)'
                ],
                borderColor: [
                    'rgba(255, 193, 7, 1)',
                    'rgba(126, 196, 255, 1)',
                    'rgba(40, 167, 69, 1)',
                    'rgba(220, 53, 69, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true
        }
    });
}

// Global functions for button actions
function editProduct(id) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    const product = products.find(p => p.id === id);
    if (product) {
        document.getElementById('productName').value = product.name;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productImage').value = product.image;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productStatus').value = product.status;
        
        // Remove the product and update the form to act as an edit
        deleteProduct(id, false);
        
        // Switch to products tab
        document.querySelector('.admin-tab[data-tab="products"]').click();
    }
}

function deleteProduct(id, showAlert = true) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    products = products.filter(p => p.id !== id);
    localStorage.setItem('lathisun_products', JSON.stringify(products));
    
    loadProducts();
    loadProductsTable();
    updateStats();
    
    if (showAlert) {
        userManager.showNotification('Product deleted successfully!', 'success');
    }
}

function updateOrderStatus(id, status) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    const order = orders.find(o => o.id === id);
    if (order) {
        order.status = status;
        localStorage.setItem('lathisun_orders', JSON.stringify(orders));
        loadOrdersTable();
        updateStats();
        
        userManager.showNotification(`Order #${id} status updated to ${status}`, 'success');
    }
}