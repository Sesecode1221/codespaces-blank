// Updated adminJS.txt
// Enhanced Admin Panel Functionality

// Data storage and configuration
const ADMIN_PASSWORD = "Lathisun123//@"; // Change this to your desired password
let isAdminAuthenticated = sessionStorage.getItem('lathisun_admin') === 'true';
let orders = JSON.parse(localStorage.getItem('lathisun_orders')) || [];
let subscribers = JSON.parse(localStorage.getItem('lathisun_subscribers')) || [];
let customers = JSON.parse(localStorage.getItem('lathisun_customers')) || [];
let products = JSON.parse(localStorage.getItem('lathisun_products')) || [];
let settings = JSON.parse(localStorage.getItem('lathisun_settings')) || {
    siteName: "Lathisun Baby Store",
    contactEmail: "info@lathisun.com",
    contactPhone: "+27 12 345 6789",
    autoBackup: "disabled"
};
let activityLog = JSON.parse(localStorage.getItem('lathisun_activity')) || [];

// Pagination and filtering
let currentProductPage = 1;
let currentOrderPage = 1;
let currentCustomerPage = 1;
const ITEMS_PER_PAGE = 10;

function initializeAdminPanel() {
    setupAdminEventListeners();
    updateStats();
    loadRecentActivity();
    initializeSystemInfo();
    
    // Setup admin event listeners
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
            adminPanel.classList.add('open');
        } else {
            loginModal.style.display = 'flex';
            passwordInput.focus();
        }
    });

    // Login button handler
    loginBtn.addEventListener('click', function() {
        const password = passwordInput.value.trim();
        
        if (password === ADMIN_PASSWORD) {
            isAdminAuthenticated = true;
            sessionStorage.setItem('lathisun_admin', 'true');
            loginModal.style.display = 'none';
            adminPanel.classList.add('open');
            passwordInput.value = '';
            loginError.style.display = 'none';
            logActivity('Admin logged in');
        } else {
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

    // Admin tabs functionality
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
            } else if (tabId === 'orders') {
                loadOrdersTable();
            } else if (tabId === 'customers') {
                loadCustomersTable();
            } else if (tabId === 'newsletter') {
                loadSubscribersTable();
                loadNewsletterHistory();
            } else if (tabId === 'analytics') {
                initializeCharts();
                loadBusinessInsights();
            } else if (tabId === 'dashboard') {
                updateStats();
                loadRecentActivity();
                loadDashboardAlerts();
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
    }, 20 * 60 * 1000); // 20 minutes
}

function setupAdminEventListeners() {
    // Add product form
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!isAdminAuthenticated) {
                alert('Please login as admin to perform this action.');
                return;
            }
            
            const productId = document.getElementById('productSubmitBtn').getAttribute('data-editing');
            const isEditing = productId !== null;
            
            const newProduct = {
                id: isEditing ? parseInt(productId) : Date.now(),
                name: document.getElementById('productName').value,
                price: parseFloat(document.getElementById('productPrice').value),
                category: document.getElementById('productCategory').value,
                image: document.getElementById('productImage').value,
                description: document.getElementById('productDescription').value,
                stock: parseInt(document.getElementById('productStock').value),
                status: document.getElementById('productStatus').value,
                tags: document.getElementById('productTags').value.split(',').map(tag => tag.trim()),
                dateAdded: isEditing ? products.find(p => p.id === parseInt(productId)).dateAdded : new Date().toISOString(),
                lastUpdated: new Date().toISOString()
            };
            
            if (isEditing) {
                // Update existing product
                const index = products.findIndex(p => p.id === parseInt(productId));
                if (index !== -1) {
                    products[index] = newProduct;
                    logActivity(`Product updated: ${newProduct.name}`);
                }
            } else {
                // Add new product
                products.push(newProduct);
                logActivity(`Product added: ${newProduct.name}`);
            }
            
            localStorage.setItem('lathisun_products', JSON.stringify(products));
            
            if (typeof loadProducts === 'function') {
                loadProducts();
            }
            loadProductsTable();
            updateStats();
            this.reset();
            resetProductForm();
            
            alert(`Product ${isEditing ? 'updated' : 'added'} successfully!`);
        });
    }

    // Product form cancel button
    const productCancelBtn = document.getElementById('productCancelBtn');
    if (productCancelBtn) {
        productCancelBtn.addEventListener('click', resetProductForm);
    }

    // Product image preview
    const productImageInput = document.getElementById('productImage');
    if (productImageInput) {
        productImageInput.addEventListener('input', function() {
            const preview = document.getElementById('imagePreview');
            if (this.value) {
                preview.innerHTML = `<img src="${this.value}" alt="Product preview" style="max-width: 200px; max-height: 200px; margin-top: 10px;">`;
            } else {
                preview.innerHTML = '';
            }
        });
    }

    // Product search and filter
    const productSearch = document.getElementById('productSearch');
    const productCategoryFilter = document.getElementById('productCategoryFilter');
    const productStatusFilter = document.getElementById('productStatusFilter');
    const clearFilters = document.getElementById('clearFilters');
    
    if (productSearch) {
        productSearch.addEventListener('input', debounce(loadProductsTable, 300));
    }
    if (productCategoryFilter) {
        productCategoryFilter.addEventListener('change', loadProductsTable);
    }
    if (productStatusFilter) {
        productStatusFilter.addEventListener('change', loadProductsTable);
    }
    if (clearFilters) {
        clearFilters.addEventListener('click', function() {
            productSearch.value = '';
            productCategoryFilter.value = '';
            productStatusFilter.value = '';
            loadProductsTable();
        });
    }

    // Bulk product actions
    const bulkDeleteProducts = document.getElementById('bulkDeleteProducts');
    const selectAllProducts = document.getElementById('selectAllProducts');
    
    if (bulkDeleteProducts) {
        bulkDeleteProducts.addEventListener('click', function() {
            const selectedProducts = document.querySelectorAll('.product-checkbox:checked');
            if (selectedProducts.length === 0) {
                alert('Please select products to delete.');
                return;
            }
            
            if (confirm(`Are you sure you want to delete ${selectedProducts.length} products?`)) {
                const productIds = Array.from(selectedProducts).map(cb => parseInt(cb.value));
                products = products.filter(p => !productIds.includes(p.id));
                localStorage.setItem('lathisun_products', JSON.stringify(products));
                
                if (typeof loadProducts === 'function') {
                    loadProducts();
                }
                loadProductsTable();
                updateStats();
                logActivity(`Bulk deleted ${productIds.length} products`);
                
                alert(`${selectedProducts.length} products deleted successfully!`);
            }
        });
    }
    
    if (selectAllProducts) {
        selectAllProducts.addEventListener('change', function() {
            const checkboxes = document.querySelectorAll('.product-checkbox');
            checkboxes.forEach(cb => {
                cb.checked = this.checked;
            });
        });
    }

    // Order search and filter
    const orderSearch = document.getElementById('orderSearch');
    const orderStatusFilter = document.getElementById('orderStatusFilter');
    const orderDateFrom = document.getElementById('orderDateFrom');
    const orderDateTo = document.getElementById('orderDateTo');
    
    if (orderSearch) {
        orderSearch.addEventListener('input', debounce(loadOrdersTable, 300));
    }
    if (orderStatusFilter) {
        orderStatusFilter.addEventListener('change', loadOrdersTable);
    }
    if (orderDateFrom) {
        orderDateFrom.addEventListener('change', loadOrdersTable);
    }
    if (orderDateTo) {
        orderDateTo.addEventListener('change', loadOrdersTable);
    }

    // Customer search
    const customerSearch = document.getElementById('customerSearch');
    if (customerSearch) {
        customerSearch.addEventListener('input', debounce(loadCustomersTable, 300));
    }

    // Hero content form
    const heroContentForm = document.getElementById('heroContentForm');
    if (heroContentForm) {
        heroContentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!isAdminAuthenticated) {
                alert('Please login as admin to perform this action.');
                return;
            }
            
            const heroTitle = document.getElementById('heroTitle').value;
            const heroDescription = document.getElementById('heroDescription').value;
            const heroButtonText = document.getElementById('heroButtonText').value;
            
            // In a real application, you would save this to your backend
            // For now, we'll just update the frontend
            const heroTitleElement = document.querySelector('.hero-content h1');
            const heroDescriptionElement = document.querySelector('.hero-content p');
            const heroButtonElement = document.querySelector('.hero-content .btn');
            
            if (heroTitleElement) heroTitleElement.textContent = heroTitle;
            if (heroDescriptionElement) heroDescriptionElement.textContent = heroDescription;
            if (heroButtonElement) heroButtonElement.textContent = heroButtonText;
            
            logActivity('Hero section updated');
            alert('Hero content updated successfully!');
        });
    }

    // Newsletter content form
    const newsletterContentForm = document.getElementById('newsletterContentForm');
    if (newsletterContentForm) {
        newsletterContentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!isAdminAuthenticated) {
                alert('Please login as admin to perform this action.');
                return;
            }
            
            const newsletterTitle = document.getElementById('newsletterTitle').value;
            const newsletterDescription = document.getElementById('newsletterDescription').value;
            
            // In a real application, you would save this to your backend
            // For now, we'll just update the frontend
            const newsletterTitleElement = document.getElementById('newsletterTitleDisplay');
            const newsletterDescriptionElement = document.getElementById('newsletterDescriptionDisplay');
            
            if (newsletterTitleElement) newsletterTitleElement.textContent = newsletterTitle;
            if (newsletterDescriptionElement) newsletterDescriptionElement.textContent = newsletterDescription;
            
            logActivity('Newsletter section updated');
            alert('Newsletter content updated successfully!');
        });
    }

    // Site settings form
    const siteSettingsForm = document.getElementById('siteSettingsForm');
    if (siteSettingsForm) {
        siteSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!isAdminAuthenticated) {
                alert('Please login as admin to perform this action.');
                return;
            }
            
            settings.siteName = document.getElementById('siteName').value;
            settings.siteDescription = document.getElementById('siteDescription').value;
            settings.contactEmail = document.getElementById('contactEmail').value;
            settings.contactPhone = document.getElementById('contactPhone').value;
            
            localStorage.setItem('lathisun_settings', JSON.stringify(settings));
            
            // Update page title
            document.title = settings.siteName;
            
            logActivity('Site settings updated');
            alert('Site settings updated successfully!');
        });
    }

    // Send newsletter form
    const sendNewsletterForm = document.getElementById('sendNewsletterForm');
    if (sendNewsletterForm) {
        sendNewsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!isAdminAuthenticated) {
                alert('Please login as admin to perform this action.');
                return;
            }
            
            const subject = document.getElementById('newsletterSubject').value;
            const content = document.getElementById('newsletterContent').value;
            const type = document.getElementById('newsletterType').value;
            const segment = document.getElementById('newsletterSegment').value;
            
            // In a real application, this would send emails to subscribers
            // For now, we'll just log it
            const newsletter = {
                id: Date.now(),
                subject,
                content,
                type,
                segment,
                dateSent: new Date().toISOString(),
                sentTo: subscribers.length,
                openRate: 0
            };
            
            let newsletterHistory = JSON.parse(localStorage.getItem('lathisun_newsletter_history')) || [];
            newsletterHistory.push(newsletter);
            localStorage.setItem('lathisun_newsletter_history', JSON.stringify(newsletterHistory));
            
            logActivity(`Newsletter sent: ${subject} to ${subscribers.length} subscribers`);
            alert(`Newsletter sent to ${subscribers.length} subscribers!`);
            this.reset();
            loadNewsletterHistory();
        });
    }

    // Send test newsletter
    const sendTestNewsletter = document.getElementById('sendTestNewsletter');
    if (sendTestNewsletter) {
        sendTestNewsletter.addEventListener('click', function() {
            const testEmail = document.getElementById('newsletterTestEmail').value;
            if (!testEmail) {
                alert('Please enter a test email address.');
                return;
            }
            
            const subject = document.getElementById('newsletterSubject').value;
            if (!subject) {
                alert('Please enter a newsletter subject first.');
                return;
            }
            
            alert(`Test newsletter sent to ${testEmail}`);
            logActivity(`Test newsletter sent to ${testEmail}`);
        });
    }

    // Admin security form
    const adminSecurityForm = document.getElementById('adminSecurityForm');
    if (adminSecurityForm) {
        adminSecurityForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!isAdminAuthenticated) {
                alert('Please login as admin to perform this action.');
                return;
            }
            
            const currentPassword = document.getElementById('currentAdminPassword').value;
            const newPassword = document.getElementById('newAdminPassword').value;
            const confirmPassword = document.getElementById('confirmAdminPassword').value;
            
            if (currentPassword !== ADMIN_PASSWORD) {
                alert('Current password is incorrect.');
                return;
            }
            
            if (newPassword !== confirmPassword) {
                alert('New passwords do not match.');
                return;
            }
            
            // In a real application, you would update the password in your backend
            // For this demo, we'll just show an alert
            alert('Password updated successfully! Note: In a real application, this would update the actual admin password.');
            
            this.reset();
            logActivity('Admin password changed');
        });
    }

    // Data management buttons
    const backupAllData = document.getElementById('backupAllData');
    const restoreData = document.getElementById('restoreData');
    const clearAllData = document.getElementById('clearAllData');
    const exportData = document.getElementById('exportData');
    
    if (backupAllData) {
        backupAllData.addEventListener('click', backupAllDataHandler);
    }
    
    if (restoreData) {
        restoreData.addEventListener('click', restoreDataHandler);
    }
    
    if (clearAllData) {
        clearAllData.addEventListener('click', function() {
            if (confirm('Are you sure you want to clear ALL data? This action cannot be undone.')) {
                localStorage.clear();
                products = [];
                orders = [];
                customers = [];
                subscribers = [];
                activityLog = [];
                
                if (typeof loadProducts === 'function') {
                    loadProducts();
                }
                loadProductsTable();
                loadOrdersTable();
                loadCustomersTable();
                loadSubscribersTable();
                updateStats();
                
                alert('All data has been cleared.');
                logActivity('All data cleared');
            }
        });
    }
    
    if (exportData) {
        exportData.addEventListener('click', exportAllData);
    }

    // Auto backup setting
    const autoBackup = document.getElementById('autoBackup');
    if (autoBackup) {
        autoBackup.value = settings.autoBackup;
        autoBackup.addEventListener('change', function() {
            settings.autoBackup = this.value;
            localStorage.setItem('lathisun_settings', JSON.stringify(settings));
        });
    }

    // Analytics period selector
    const analyticsPeriod = document.getElementById('analyticsPeriod');
    if (analyticsPeriod) {
        analyticsPeriod.addEventListener('change', function() {
            initializeCharts();
            loadBusinessInsights();
        });
    }

    // Subscribe form (this should be in main.js, but keeping it here for now)
    const subscribeForm = document.getElementById('subscribeForm');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = this.querySelector('input[type="email"]').value;
            
            if (!subscribers.includes(email)) {
                subscribers.push(email);
                localStorage.setItem('lathisun_subscribers', JSON.stringify(subscribers));
                updateStats();
                logActivity(`New subscriber: ${email}`);
            }
            
            alert('Thank you for subscribing to our newsletter!');
            this.reset();
        });
    }
}

// Stats and Analytics
function updateStats() {
    const totalProductsElem = document.getElementById('totalProducts');
    const totalOrdersElem = document.getElementById('totalOrders');
    const pendingOrdersElem = document.getElementById('pendingOrders');
    const totalRevenueElem = document.getElementById('totalRevenue');
    const totalCustomersElem = document.getElementById('totalCustomers');
    const totalSubscribersElem = document.getElementById('totalSubscribers');

    if (totalProductsElem) totalProductsElem.textContent = products.length;
    if (totalOrdersElem) totalOrdersElem.textContent = orders.length;
    
    const pendingOrders = orders.filter(order => order.status === 'pending').length;
    if (pendingOrdersElem) pendingOrdersElem.textContent = pendingOrders;
    
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
    if (totalRevenueElem) totalRevenueElem.textContent = `R${totalRevenue.toFixed(2)}`;
    
    if (totalCustomersElem) totalCustomersElem.textContent = customers.length;
    if (totalSubscribersElem) totalSubscribersElem.textContent = subscribers.length;
    
    // Calculate trends (simplified - in a real app, you'd compare with previous period)
    document.getElementById('productsTrend').textContent = '+0%';
    document.getElementById('ordersTrend').textContent = '+0%';
    document.getElementById('pendingTrend').textContent = '+0%';
    document.getElementById('revenueTrend').textContent = '+0%';
    document.getElementById('customersTrend').textContent = '+0%';
    document.getElementById('subscribersTrend').textContent = '+0%';
}

function loadDashboardAlerts() {
    const alertsContainer = document.getElementById('dashboardAlerts');
    if (!alertsContainer) return;
    
    let alerts = [];
    
    // Check for low stock products
    const lowStockProducts = products.filter(p => p.stock < 10 && p.stock > 0);
    if (lowStockProducts.length > 0) {
        alerts.push({
            type: 'warning',
            message: `${lowStockProducts.length} products are running low on stock`,
            action: 'View Products'
        });
    }
    
    // Check for out of stock products
    const outOfStockProducts = products.filter(p => p.stock === 0);
    if (outOfStockProducts.length > 0) {
        alerts.push({
            type: 'error',
            message: `${outOfStockProducts.length} products are out of stock`,
            action: 'View Products'
        });
    }
    
    // Check for pending orders
    const pendingOrders = orders.filter(o => o.status === 'pending');
    if (pendingOrders.length > 0) {
        alerts.push({
            type: 'info',
            message: `${pendingOrders.length} orders are pending`,
            action: 'View Orders'
        });
    }
    
    if (alerts.length === 0) {
        alerts.push({
            type: 'success',
            message: 'All systems are running smoothly',
            action: ''
        });
    }
    
    alertsContainer.innerHTML = alerts.map(alert => `
        <div class="alert alert-${alert.type}">
            <p>${alert.message}</p>
            ${alert.action ? `<button class="btn btn-small" onclick="document.querySelector('.admin-tab[data-tab=\\'${alert.action === 'View Products' ? 'products' : 'orders'}\\']').click()">${alert.action}</button>` : ''}
        </div>
    `).join('');
}

function loadRecentActivity() {
    const activityContainer = document.getElementById('recentActivity');
    if (!activityContainer) return;
    
    // Get recent activities (last 10)
    const recentActivities = activityLog.slice(-10).reverse();
    
    if (recentActivities.length === 0) {
        activityContainer.innerHTML = '<p>No recent activity</p>';
        return;
    }
    
    activityContainer.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="fas fa-${getActivityIcon(activity.action)}"></i>
            </div>
            <div class="activity-details">
                <p class="activity-action">${activity.action}</p>
                <p class="activity-time">${formatTime(activity.timestamp)}</p>
            </div>
        </div>
    `).join('');
}

function getActivityIcon(action) {
    if (action.includes('login')) return 'sign-in-alt';
    if (action.includes('Product')) return 'box';
    if (action.includes('Order')) return 'shopping-cart';
    if (action.includes('subscriber')) return 'envelope';
    if (action.includes('settings')) return 'cog';
    return 'info-circle';
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
}

function logActivity(action) {
    const activity = {
        action,
        timestamp: new Date().toISOString()
    };
    
    activityLog.push(activity);
    localStorage.setItem('lathisun_activity', JSON.stringify(activityLog));
    
    // Update recent activity if on dashboard
    if (document.getElementById('dashboard-tab').classList.contains('active')) {
        loadRecentActivity();
    }
}

// Product Management
function loadProductsTable(page = 1) {
    const tableBody = document.getElementById('productsTableBody');
    const tableInfo = document.getElementById('productsTableInfo');
    const pagination = document.getElementById('productsPagination');
    
    if (!tableBody) return;
    
    // Get filters
    const searchTerm = document.getElementById('productSearch')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('productCategoryFilter')?.value || '';
    const statusFilter = document.getElementById('productStatusFilter')?.value || '';
    
    // Filter products
    let filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                             product.description.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || product.category === categoryFilter;
        const matchesStatus = !statusFilter || product.status === statusFilter;
        
        return matchesSearch && matchesCategory && matchesStatus;
    });
    
    // Calculate pagination
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    // Update table info
    if (tableInfo) {
        tableInfo.textContent = `Showing ${startIndex + 1}-${endIndex} of ${filteredProducts.length} products`;
    }
    
    // Update pagination
    if (pagination) {
        pagination.innerHTML = createPagination(page, totalPages, 'products');
    }
    
    // Populate table
    tableBody.innerHTML = '';
    
    if (paginatedProducts.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="no-data">No products found</td></tr>';
        return;
    }
    
    paginatedProducts.forEach(product => {
        const row = document.createElement('tr');
        
        let statusClass = '';
        if (product.status === 'available') statusClass = 'status-available';
        else if (product.status === 'out-of-stock') statusClass = 'status-out-of-stock';
        else if (product.status === 'coming-soon') statusClass = 'status-coming-soon';
        
        row.innerHTML = `
            <td><input type="checkbox" class="product-checkbox" value="${product.id}"></td>
            <td>
                <div class="product-info">
                    <img src="${product.image}" alt="${product.name}" class="product-thumb">
                    <span>${product.name}</span>
                </div>
            </td>
            <td>R${product.price.toFixed(2)}</td>
            <td>${formatCategory(product.category)}</td>
            <td>${product.stock}</td>
            <td><span class="status-badge ${statusClass}">${formatStatus(product.status)}</span></td>
            <td>
                <button class="btn btn-primary btn-small" onclick="editProduct(${product.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteProduct(${product.id})">Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    currentProductPage = page;
}

function formatCategory(category) {
    const categories = {
        'bodysuits': 'Bodysuits',
        'socks-shoes': 'Socks & Shoes',
        'accessories': 'Accessories',
        'sleepwear': 'Sleepwear'
    };
    return categories[category] || category;
}

function formatStatus(status) {
    const statusMap = {
        'available': 'Available',
        'out-of-stock': 'Out of Stock',
        'coming-soon': 'Coming Soon'
    };
    return statusMap[status] || status;
}

function resetProductForm() {
    const form = document.getElementById('addProductForm');
    const submitBtn = document.getElementById('productSubmitBtn');
    const cancelBtn = document.getElementById('productCancelBtn');
    
    if (form) form.reset();
    if (submitBtn) {
        submitBtn.textContent = 'Add Product';
        submitBtn.removeAttribute('data-editing');
    }
    if (cancelBtn) cancelBtn.style.display = 'none';
    if (document.getElementById('imagePreview')) {
        document.getElementById('imagePreview').innerHTML = '';
    }
}

// Order Management
function loadOrdersTable(page = 1) {
    const tableBody = document.getElementById('ordersTableBody');
    const tableInfo = document.getElementById('ordersTableInfo');
    const pagination = document.getElementById('ordersPagination');
    
    if (!tableBody) return;
    
    // Get filters
    const searchTerm = document.getElementById('orderSearch')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('orderStatusFilter')?.value || '';
    const dateFrom = document.getElementById('orderDateFrom')?.value || '';
    const dateTo = document.getElementById('orderDateTo')?.value || '';
    
    // Filter orders
    let filteredOrders = orders.filter(order => {
        const matchesSearch = order.customer.toLowerCase().includes(searchTerm) || 
                             order.product.toLowerCase().includes(searchTerm) ||
                             order.id.toString().includes(searchTerm);
        const matchesStatus = !statusFilter || order.status === statusFilter;
        const matchesDate = (!dateFrom || order.date >= dateFrom) && 
                           (!dateTo || order.date <= dateTo);
        
        return matchesSearch && matchesStatus && matchesDate;
    });
    
    // Calculate pagination
    const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredOrders.length);
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);
    
    // Update table info
    if (tableInfo) {
        tableInfo.textContent = `Showing ${startIndex + 1}-${endIndex} of ${filteredOrders.length} orders`;
    }
    
    // Update pagination
    if (pagination) {
        pagination.innerHTML = createPagination(page, totalPages, 'orders');
    }
    
    // Populate table
    tableBody.innerHTML = '';
    
    if (paginatedOrders.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" class="no-data">No orders found</td></tr>';
        return;
    }
    
    paginatedOrders.forEach(order => {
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
                <button class="btn btn-info btn-small" onclick="viewOrderDetails(${order.id})">View</button>
                <button class="btn btn-success btn-small" onclick="updateOrderStatus(${order.id}, 'completed')">Complete</button>
                <button class="btn btn-warning btn-small" onclick="updateOrderStatus(${order.id}, 'processing')">Process</button>
                <button class="btn btn-danger btn-small" onclick="updateOrderStatus(${order.id}, 'cancelled')">Cancel</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    currentOrderPage = page;
}

function viewOrderDetails(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    const modal = document.getElementById('orderDetailsModal');
    const content = document.getElementById('orderDetailsContent');
    
    if (!modal || !content) return;
    
    content.innerHTML = `
        <div class="order-details">
            <div class="detail-row">
                <strong>Order ID:</strong> #${order.id}
            </div>
            <div class="detail-row">
                <strong>Customer:</strong> ${order.customer}
            </div>
            <div class="detail-row">
                <strong>Product:</strong> ${order.product}
            </div>
            <div class="detail-row">
                <strong>Amount:</strong> R${order.amount.toFixed(2)}
            </div>
            <div class="detail-row">
                <strong>Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span>
            </div>
            <div class="detail-row">
                <strong>Date:</strong> ${order.date}
            </div>
            ${order.email ? `<div class="detail-row"><strong>Email:</strong> ${order.email}</div>` : ''}
            ${order.phone ? `<div class="detail-row"><strong>Phone:</strong> ${order.phone}</div>` : ''}
            ${order.address ? `<div class="detail-row"><strong>Address:</strong> ${order.address}</div>` : ''}
        </div>
    `;
    
    modal.style.display = 'block';
    
    // Close modal when clicking on X
    const closeBtn = modal.querySelector('.close');
    if (closeBtn) {
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };
    }
    
    // Close modal when clicking outside
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
}

// Customer Management
function loadCustomersTable(page = 1) {
    const tableBody = document.getElementById('customersTableBody');
    const tableInfo = document.getElementById('customersTableInfo');
    const pagination = document.getElementById('customersPagination');
    
    if (!tableBody) return;
    
    // Get filters
    const searchTerm = document.getElementById('customerSearch')?.value.toLowerCase() || '';
    
    // Filter customers
    let filteredCustomers = customers.filter(customer => {
        return customer.name.toLowerCase().includes(searchTerm) || 
               customer.email.toLowerCase().includes(searchTerm);
    });
    
    // Calculate pagination
    const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE);
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredCustomers.length);
    const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex);
    
    // Update table info
    if (tableInfo) {
        tableInfo.textContent = `Showing ${startIndex + 1}-${endIndex} of ${filteredCustomers.length} customers`;
    }
    
    // Update pagination
    if (pagination) {
        pagination.innerHTML = createPagination(page, totalPages, 'customers');
    }
    
    // Populate table
    tableBody.innerHTML = '';
    
    if (paginatedCustomers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="no-data">No customers found</td></tr>';
        return;
    }
    
    paginatedCustomers.forEach(customer => {
        const row = document.createElement('tr');
        
        // Calculate customer stats
        const customerOrders = orders.filter(o => o.customer === customer.name);
        const totalSpent = customerOrders.reduce((sum, order) => sum + order.amount, 0);
        const lastOrder = customerOrders.length > 0 ? 
            customerOrders[customerOrders.length - 1].date : 'No orders';
        
        row.innerHTML = `
            <td>#${customer.id}</td>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone || 'N/A'}</td>
            <td>${customerOrders.length}</td>
            <td>R${totalSpent.toFixed(2)}</td>
            <td>${lastOrder}</td>
            <td>
                <button class="btn btn-info btn-small" onclick="viewCustomerDetails(${customer.id})">View</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    currentCustomerPage = page;
}

function viewCustomerDetails(id) {
    const customer = customers.find(c => c.id === id);
    if (!customer) return;
    
    const modal = document.getElementById('customerDetailsModal');
    const content = document.getElementById('customerDetailsContent');
    
    if (!modal || !content) return;
    
    // Get customer orders
    const customerOrders = orders.filter(o => o.customer === customer.name);
    const totalSpent = customerOrders.reduce((sum, order) => sum + order.amount, 0);
    const averageOrder = customerOrders.length > 0 ? totalSpent / customerOrders.length : 0;
    
    content.innerHTML = `
        <div class="customer-details">
            <div class="detail-section">
                <h4>Customer Information</h4>
                <div class="detail-row">
                    <strong>Name:</strong> ${customer.name}
                </div>
                <div class="detail-row">
                    <strong>Email:</strong> ${customer.email}
                </div>
                ${customer.phone ? `<div class="detail-row"><strong>Phone:</strong> ${customer.phone}</div>` : ''}
                ${customer.address ? `<div class="detail-row"><strong>Address:</strong> ${customer.address}</div>` : ''}
                <div class="detail-row">
                    <strong>Member Since:</strong> ${customer.dateCreated || 'N/A'}
                </div>
            </div>
            
            <div class="detail-section">
                <h4>Order Statistics</h4>
                <div class="detail-row">
                    <strong>Total Orders:</strong> ${customerOrders.length}
                </div>
                <div class="detail-row">
                    <strong>Total Spent:</strong> R${totalSpent.toFixed(2)}
                </div>
                <div class="detail-row">
                    <strong>Average Order:</strong> R${averageOrder.toFixed(2)}
                </div>
            </div>
            
            ${customerOrders.length > 0 ? `
            <div class="detail-section">
                <h4>Recent Orders</h4>
                <div class="orders-list">
                    ${customerOrders.slice(-5).reverse().map(order => `
                        <div class="order-item">
                            <div>#${order.id} - ${order.product}</div>
                            <div>R${order.amount.toFixed(2)} - ${order.date}</div>
                            <div><span class="status-badge status-${order.status}">${order.status}</span></div>
                        </div>
                    `).join('')}
                </div>
            </div>
            ` : ''}
        </div>
    `;
    
    modal.style.display = 'block';
    
    // Close modal when clicking on X
    const closeBtn = modal.querySelector('.close');
    if (closeBtn) {
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };
    }
    
    // Close modal when clicking outside
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
}

// Newsletter Management
function loadSubscribersTable() {
    const tableBody = document.getElementById('subscribersTableBody');
    const tableInfo = document.getElementById('subscribersTableInfo');
    
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (subscribers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="no-data">No subscribers found</td></tr>';
        if (tableInfo) tableInfo.textContent = 'Showing 0 subscribers';
        return;
    }
    
    subscribers.forEach(subscriber => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${subscriber}</td>
            <td>${new Date().toLocaleDateString()}</td>
            <td><span class="status-badge status-available">Active</span></td>
            <td>
                <button class="btn btn-danger btn-small" onclick="removeSubscriber('${subscriber}')">Remove</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    if (tableInfo) tableInfo.textContent = `Showing ${subscribers.length} subscribers`;
}

function loadNewsletterHistory() {
    const tableBody = document.getElementById('newsletterHistoryBody');
    if (!tableBody) return;
    
    const newsletterHistory = JSON.parse(localStorage.getItem('lathisun_newsletter_history')) || [];
    
    tableBody.innerHTML = '';
    
    if (newsletterHistory.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="no-data">No newsletter history</td></tr>';
        return;
    }
    
    newsletterHistory.slice(-10).reverse().forEach(newsletter => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${newsletter.subject}</td>
            <td>${newsletter.type}</td>
            <td>${newsletter.sentTo} subscribers</td>
            <td>${new Date(newsletter.dateSent).toLocaleDateString()}</td>
            <td>${newsletter.openRate}%</td>
        `;
        tableBody.appendChild(row);
    });
}

function removeSubscriber(email) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    if (confirm(`Are you sure you want to remove ${email} from the newsletter?`)) {
        subscribers = subscribers.filter(sub => sub !== email);
        localStorage.setItem('lathisun_subscribers', JSON.stringify(subscribers));
        loadSubscribersTable();
        updateStats();
        logActivity(`Subscriber removed: ${email}`);
        
        alert('Subscriber removed successfully!');
    }
}

// Analytics and Charts
function initializeCharts() {
    const period = parseInt(document.getElementById('analyticsPeriod')?.value || 30);
    
    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        // Generate mock sales data for the selected period
        const salesData = generateSalesData(period);
        
        new Chart(salesCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: salesData.labels,
                datasets: [{
                    label: 'Sales',
                    data: salesData.values,
                    borderColor: 'rgba(255, 126, 185, 1)',
                    backgroundColor: 'rgba(255, 126, 185, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Most Popular Products Chart
    const popularCtx = document.getElementById('popularProductsChart');
    if (popularCtx) {
        // Get top 5 products by "popularity" (mock data)
        const topProducts = products.slice(0, 5);
        
        new Chart(popularCtx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: topProducts.map(p => p.name),
                datasets: [{
                    label: 'Popularity',
                    data: topProducts.map(p => Math.floor(Math.random() * 100) + 1),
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
    }
    
    // Sales by Category Chart
    const salesCategoryCtx = document.getElementById('salesByCategoryChart');
    if (salesCategoryCtx) {
        new Chart(salesCategoryCtx.getContext('2d'), {
            type: 'pie',
            data: {
                labels: ['Bodysuits', 'Socks & Shoes', 'Accessories', 'Sleepwear'],
                datasets: [{
                    data: [35, 25, 20, 20],
                    backgroundColor: [
                        'rgba(255, 126, 185, 0.7)',
                        'rgba(126, 196, 255, 0.7)',
                        'rgba(255, 209, 102, 0.7)',
                        'rgba(40, 167, 69, 0.7)'
                    ],
                    borderColor: [
                        'rgba(255, 126, 185, 1)',
                        'rgba(126, 196, 255, 1)',
                        'rgba(255, 209, 102, 1)',
                        'rgba(40, 167, 69, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true
            }
        });
    }
    
    // Order Status Chart
    const orderCtx = document.getElementById('orderStatusChart');
    if (orderCtx) {
        new Chart(orderCtx.getContext('2d'), {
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
    
    // Customer Acquisition Chart
    const customerCtx = document.getElementById('customerAcquisitionChart');
    if (customerCtx) {
        // Generate mock customer acquisition data
        const customerData = generateCustomerData(period);
        
        new Chart(customerCtx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: customerData.labels,
                datasets: [{
                    label: 'New Customers',
                    data: customerData.values,
                    backgroundColor: 'rgba(126, 196, 255, 0.7)',
                    borderColor: 'rgba(126, 196, 255, 1)',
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
    }
    
    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        // Generate mock revenue data
        const revenueData = generateRevenueData(period);
        
        new Chart(revenueCtx.getContext('2d'), {
            type: 'line',
            data: {
                labels: revenueData.labels,
                datasets: [{
                    label: 'Revenue',
                    data: revenueData.values,
                    borderColor: 'rgba(40, 167, 69, 1)',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

function generateSalesData(days) {
    const labels = [];
    const values = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        values.push(Math.floor(Math.random() * 50) + 10);
    }
    
    return { labels, values };
}

function generateCustomerData(days) {
    const labels = [];
    const values = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        values.push(Math.floor(Math.random() * 10) + 1);
    }
    
    return { labels, values };
}

function generateRevenueData(days) {
    const labels = [];
    const values = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        values.push(Math.floor(Math.random() * 1000) + 100);
    }
    
    return { labels, values };
}

function loadBusinessInsights() {
    const insightsContainer = document.getElementById('businessInsights');
    if (!insightsContainer) return;
    
    const period = parseInt(document.getElementById('analyticsPeriod')?.value || 30);
    
    // Calculate insights
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
    const conversionRate = customers.length > 0 ? (orders.length / customers.length) * 100 : 0;
    
    const lowStockCount = products.filter(p => p.stock < 10 && p.stock > 0).length;
    const outOfStockCount = products.filter(p => p.stock === 0).length;
    
    // Most popular category
    const categoryCounts = {};
    products.forEach(product => {
        categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1;
    });
    const popularCategory = Object.keys(categoryCounts).reduce((a, b) => 
        categoryCounts[a] > categoryCounts[b] ? a : b, '');
    
    const insights = [
        {
            type: 'info',
            text: `Your average order value is R${avgOrderValue.toFixed(2)}`
        },
        {
            type: orders.length > 10 ? 'success' : 'warning',
            text: `You have ${orders.length} orders in the last ${period} days`
        },
        {
            type: conversionRate > 5 ? 'success' : 'warning',
            text: `Your conversion rate is ${conversionRate.toFixed(1)}%`
        },
        {
            type: lowStockCount > 0 ? 'warning' : 'success',
            text: `${lowStockCount} products are running low on stock`
        },
        {
            type: outOfStockCount > 0 ? 'error' : 'success',
            text: `${outOfStockCount} products are out of stock`
        },
        {
            type: 'info',
            text: `Your most popular category is ${formatCategory(popularCategory)}`
        }
    ];
    
    insightsContainer.innerHTML = insights.map(insight => `
        <div class="insight insight-${insight.type}">
            <i class="fas fa-${getInsightIcon(insight.type)}"></i>
            <span>${insight.text}</span>
        </div>
    `).join('');
}

function getInsightIcon(type) {
    const icons = {
        'success': 'check-circle',
        'info': 'info-circle',
        'warning': 'exclamation-triangle',
        'error': 'exclamation-circle'
    };
    return icons[type] || 'info-circle';
}

// Data Management
function backupAllDataHandler() {
    const backup = {
        products,
        orders,
        customers,
        subscribers,
        settings,
        activityLog,
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(backup, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lathisun-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // Update last backup time
    document.getElementById('lastBackup').textContent = new Date().toLocaleString();
    localStorage.setItem('lathisun_last_backup', new Date().toISOString());
    
    logActivity('Data backup created');
    alert('Backup created successfully!');
}

function restoreDataHandler() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const backup = JSON.parse(e.target.result);
                
                if (confirm('Are you sure you want to restore from this backup? This will replace all current data.')) {
                    if (backup.products) {
                        products = backup.products;
                        localStorage.setItem('lathisun_products', JSON.stringify(products));
                    }
                    
                    if (backup.orders) {
                        orders = backup.orders;
                        localStorage.setItem('lathisun_orders', JSON.stringify(orders));
                    }
                    
                    if (backup.customers) {
                        customers = backup.customers;
                        localStorage.setItem('lathisun_customers', JSON.stringify(customers));
                    }
                    
                    if (backup.subscribers) {
                        subscribers = backup.subscribers;
                        localStorage.setItem('lathisun_subscribers', JSON.stringify(subscribers));
                    }
                    
                    if (backup.settings) {
                        settings = backup.settings;
                        localStorage.setItem('lathisun_settings', JSON.stringify(settings));
                    }
                    
                    if (backup.activityLog) {
                        activityLog = backup.activityLog;
                        localStorage.setItem('lathisun_activity', JSON.stringify(activityLog));
                    }
                    
                    // Refresh all tables and stats
                    if (typeof loadProducts === 'function') {
                        loadProducts();
                    }
                    loadProductsTable();
                    loadOrdersTable();
                    loadCustomersTable();
                    loadSubscribersTable();
                    updateStats();
                    initializeSystemInfo();
                    
                    logActivity('Data restored from backup');
                    alert('Data restored successfully!');
                }
            } catch (error) {
                alert('Error restoring backup: Invalid file format');
            }
        };
        
        reader.readAsText(file);
    };
    
    input.click();
}

function exportAllData() {
    const data = {
        products,
        orders,
        customers,
        subscribers,
        exportedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lathisun-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    logActivity('All data exported');
    alert('Data exported successfully!');
}

function initializeSystemInfo() {
    // Calculate total data size
    let totalSize = 0;
    const keys = [
        'lathisun_products', 'lathisun_orders', 'lathisun_customers',
        'lathisun_subscribers', 'lathisun_settings', 'lathisun_activity'
    ];
    
    keys.forEach(key => {
        const data = localStorage.getItem(key);
        if (data) {
            totalSize += new Blob([data]).size;
        }
    });
    
    // Update system info
    document.getElementById('systemVersion').textContent = '1.1.0';
    document.getElementById('lastBackup').textContent = 
        localStorage.getItem('lathisun_last_backup') ? 
        new Date(localStorage.getItem('lathisun_last_backup')).toLocaleString() : 'Never';
    document.getElementById('totalDataSize').textContent = `${(totalSize / 1024).toFixed(2)} KB`;
    document.getElementById('systemProducts').textContent = products.length;
    document.getElementById('systemOrders').textContent = orders.length;
    document.getElementById('systemCustomers').textContent = customers.length;
}

// Utility Functions
function createPagination(currentPage, totalPages, type) {
    if (totalPages <= 1) return '';
    
    let paginationHtml = '';
    
    // Previous button
    if (currentPage > 1) {
        paginationHtml += `<button class="pagination-btn" onclick="load${type.charAt(0).toUpperCase() + type.slice(1)}Table(${currentPage - 1})">Previous</button>`;
    }
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            paginationHtml += `<button class="pagination-btn active">${i}</button>`;
        } else {
            paginationHtml += `<button class="pagination-btn" onclick="load${type.charAt(0).toUpperCase() + type.slice(1)}Table(${i})">${i}</button>`;
        }
    }
    
    // Next button
    if (currentPage < totalPages) {
        paginationHtml += `<button class="pagination-btn" onclick="load${type.charAt(0).toUpperCase() + type.slice(1)}Table(${currentPage + 1})">Next</button>`;
    }
    
    return paginationHtml;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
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
        document.getElementById('productTags').value = product.tags ? product.tags.join(', ') : '';
        
        // Update form to edit mode
        const submitBtn = document.getElementById('productSubmitBtn');
        const cancelBtn = document.getElementById('productCancelBtn');
        
        submitBtn.textContent = 'Update Product';
        submitBtn.setAttribute('data-editing', id);
        cancelBtn.style.display = 'inline-block';
        
        // Scroll to form
        document.getElementById('addProductForm').scrollIntoView({ behavior: 'smooth' });
        
        // Update image preview
        const preview = document.getElementById('imagePreview');
        if (product.image) {
            preview.innerHTML = `<img src="${product.image}" alt="Product preview" style="max-width: 200px; max-height: 200px; margin-top: 10px;">`;
        }
    }
}

function deleteProduct(id, showAlert = true) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('lathisun_products', JSON.stringify(products));
        
        if (typeof loadProducts === 'function') {
            loadProducts();
        }
        loadProductsTable();
        updateStats();
        
        logActivity(`Product deleted: ${product.name}`);
        
        if (showAlert) {
            alert('Product deleted successfully!');
        }
    }
}

function updateOrderStatus(id, status) {
    if (!isAdminAuthenticated) {
        alert('Please login as admin to perform this action.');
        return;
    }
    
    const order = orders.find(o => o.id === id);
    if (order) {
        const oldStatus = order.status;
        order.status = status;
        localStorage.setItem('lathisun_orders', JSON.stringify(orders));
        loadOrdersTable(currentOrderPage);
        updateStats();
        
        logActivity(`Order #${id} status changed from ${oldStatus} to ${status}`);
        
        alert(`Order #${id} status updated to ${status}`);
    }
}

// Make functions globally available
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.updateOrderStatus = updateOrderStatus;
window.viewOrderDetails = viewOrderDetails;
window.viewCustomerDetails = viewCustomerDetails;
window.removeSubscriber = removeSubscriber;
window.loadProductsTable = loadProductsTable;
window.loadOrdersTable = loadOrdersTable;
window.loadCustomersTable = loadCustomersTable;