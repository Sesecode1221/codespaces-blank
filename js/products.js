// Products functionality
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
    }
];

function initializeProducts() {
    loadProducts();
    setupProductEventListeners();
}

function loadProducts() {
    const productGrid = document.getElementById('productGrid');
    if (!productGrid) return;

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
                <button class="add-to-cart-btn" ${product.status !== 'available' || product.stock === 0 ? 'disabled' : ''}>
                    ${product.status !== 'available' || product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        `;

        const addToCartBtn = productCard.querySelector('.add-to-cart-btn');
        if (addToCartBtn && !addToCartBtn.disabled) {
            addToCartBtn.addEventListener('click', function() {
                openPaymentModal(product);
            });
        }

        productGrid.appendChild(productCard);
    });
}

function openPaymentModal(product) {
    const modal = document.getElementById('payment-modal');
    const form = document.getElementById('payment-form');
    
    document.getElementById('product').value = product.name;
    document.getElementById('amount').value = product.price.toFixed(2);
    
    modal.style.display = 'flex';
}

function setupProductEventListeners() {
    // Add any product-specific event listeners here
}