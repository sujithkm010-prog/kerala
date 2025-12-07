document.addEventListener('DOMContentLoaded', () => {
    console.log('Frontend JavaScript loaded.');

    const productsSection = document.getElementById('products');

    // Future JavaScript will go here

    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    const cartIcon = document.getElementById('cart-icon');
    const cartCountSpan = document.getElementById('cart-count');
    const cartSection = document.getElementById('cart');
    const cartItemsDiv = document.getElementById('cart-items');
    const cartTotalSpan = document.getElementById('cart-total');
    const closeCartButton = document.getElementById('close-cart');
    const checkoutButton = document.getElementById('checkout-button');

    const discountPopup = document.getElementById('discount-popup');
    const closePopupButton = document.querySelector('#discount-popup .close-button');
    const closePopupButtonFooter = document.getElementById('close-popup-button');
    const discountItemsDiv = document.getElementById('discount-items');

    const updateCartCount = () => {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountSpan.textContent = totalItems;
    };

    const saveCart = () => {
        localStorage.setItem('cart', JSON.stringify(cart));
    };

    const renderCart = () => {
        cartItemsDiv.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsDiv.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const cartItemDiv = document.createElement('div');
                cartItemDiv.classList.add('cart-item');
                cartItemDiv.innerHTML = `
                    <span>${item.name} x ${item.quantity}</span>
                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                    <button class="remove-from-cart" data-id="${item.id}">Remove</button>
                `;
                cartItemsDiv.appendChild(cartItemDiv);
                total += item.price * item.quantity;
            });
        }
        cartTotalSpan.textContent = total.toFixed(2);
        updateCartCount();
        saveCart();
    };

    const addToCart = (product) => {
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        renderCart();
    };

    const removeFromCart = (productId) => {
        cart = cart.filter(item => item.id !== productId);
        renderCart();
    };

    productsSection.addEventListener('click', (event) => {
        if (event.target.tagName === 'BUTTON' && event.target.textContent === 'Add to Cart') {
            const productCard = event.target.closest('.product-card');
            const productId = parseInt(productCard.dataset.id); // Assuming product cards have a data-id attribute
            const productName = productCard.querySelector('h3').textContent;
            const productPrice = parseFloat(productCard.querySelector('.price').textContent.replace('$', ''));
            const productImageUrl = productCard.querySelector('img').src;
            const productDescription = productCard.querySelector('p').textContent;
            addToCart({ id: productId, name: productName, price: productPrice, image_url: productImageUrl, description: productDescription });
        }
    });

    cartItemsDiv.addEventListener('click', (event) => {
        if (event.target.classList.contains('remove-from-cart')) {
            const productId = parseInt(event.target.dataset.id);
            removeFromCart(productId);
        }
    });

    cartIcon.addEventListener('click', (event) => {
        event.preventDefault();
        cartSection.style.display = cartSection.style.display === 'none' ? 'block' : 'none';
        renderCart(); // Re-render cart when shown to ensure it's up-to-date
    });

    closeCartButton.addEventListener('click', () => {
        cartSection.style.display = 'none';
    });

    checkoutButton.addEventListener('click', () => {
        // alert('Proceed to Checkout (Not yet implemented)');
        // TODO: Implement actual checkout logic later
        window.location.href = '/checkout';
    });

    // Initial render of cart on page load
    renderCart();

    // Function to fetch and display products
    const fetchProducts = async () => {
        try {
            const response = await fetch('/api/products');
            const data = await response.json();

            if (data.message === 'success' && data.data.length > 0) {
                productsSection.innerHTML = '<h2>Our Products</h2>'; // Clear existing content
                data.data.forEach(product => {
                    const productCard = document.createElement('div');
                    productCard.classList.add('product-card');
                    productCard.dataset.id = product.id; // Add this line
                    productCard.innerHTML = `
                        <img src="${product.image_url}" alt="${product.name}" data-id="${product.id}">
                        <h3>${product.name}</h3>
                        <p>${product.description}</p>
                        <p class="price">$${product.price.toFixed(2)}</p>
                        <button>Add to Cart</button>
                    `;
                    productsSection.appendChild(productCard);
                });
            } else {
                productsSection.innerHTML = '<p>No products found.</p>';
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            productsSection.innerHTML = '<p>Failed to load products.</p>';
        }
    };

    // Function to fetch and display daily specials
    const fetchDailySpecials = async () => {
        try {
            const response = await fetch('/api/daily-specials');
            const data = await response.json();

            if (data.message === 'success' && data.data.length > 0) {
                discountItemsDiv.innerHTML = '';
                data.data.forEach(item => {
                    const discountItemDiv = document.createElement('div');
                    discountItemDiv.classList.add('discount-item');
                    const originalPrice = item.price;
                    const discountedPrice = originalPrice * (1 - item.discount_percentage / 100);
                    discountItemDiv.innerHTML = `
                        <img src="${item.image_url}" alt="${item.name}">
                        <h3>${item.name}</h3>
                        <p>Original Price: <span class="original-price">$${originalPrice.toFixed(2)}</span></p>
                        <p>Discounted Price: <span class="discounted-price">$${discountedPrice.toFixed(2)}</span> (${item.discount_percentage}% off)</p>
                    `;
                    discountItemsDiv.appendChild(discountItemDiv);
                });
                discountPopup.style.display = 'block'; // Show pop-up
            } else {
                console.log('No daily specials today.');
            }
        } catch (error) {
            console.error('Error fetching daily specials:', error);
        }
    };

    // Event listeners for discount pop-up
    closePopupButton.addEventListener('click', () => {
        discountPopup.style.display = 'none';
    });

    closePopupButtonFooter.addEventListener('click', () => {
        discountPopup.style.display = 'none';
    });

    // Call functions on DOMContentLoaded
    fetchProducts();
    fetchDailySpecials();
});
