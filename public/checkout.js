document.addEventListener('DOMContentLoaded', () => {
    const deliveryAddressForm = document.getElementById('delivery-address-form');
    const sameAsDeliveryCheckbox = document.getElementById('same-as-delivery');
    const billingAddressFields = document.getElementById('billing-address-fields');
    const checkoutCartSummaryDiv = document.getElementById('checkout-cart-summary');
    const checkoutTotalSpan = document.getElementById('checkout-total');

    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // Function to display cart summary on checkout page
    const renderCheckoutSummary = () => {
        checkoutCartSummaryDiv.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            checkoutCartSummaryDiv.innerHTML = '<p>Your cart is empty.</p>';
            document.getElementById('place-order-button').disabled = true;
        } else {
            cart.forEach(item => {
                const summaryItemDiv = document.createElement('div');
                summaryItemDiv.classList.add('checkout-summary-item');
                summaryItemDiv.innerHTML = `
                    <span>${item.name} x ${item.quantity}</span>
                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                `;
                checkoutCartSummaryDiv.appendChild(summaryItemDiv);
                total += item.price * item.quantity;
            });
            document.getElementById('place-order-button').disabled = false;
        }
        checkoutTotalSpan.textContent = total.toFixed(2);
    };

    // Toggle billing address fields based on checkbox
    sameAsDeliveryCheckbox.addEventListener('change', () => {
        if (sameAsDeliveryCheckbox.checked) {
            billingAddressFields.style.display = 'none';
            // Optionally, copy delivery address to billing fields
            document.getElementById('billing-name').value = document.getElementById('name').value;
            document.getElementById('billing-street').value = document.getElementById('street').value;
            document.getElementById('billing-city').value = document.getElementById('city').value;
            document.getElementById('billing-state').value = document.getElementById('state').value;
            document.getElementById('billing-zip').value = document.getElementById('zip').value;
        } else {
            billingAddressFields.style.display = 'block';
        }
    });

    // Handle form submission
    deliveryAddressForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (cart.length === 0) {
            alert('Your cart is empty. Please add items before placing an order.');
            return;
        }

        const deliveryAddress = {
            name: document.getElementById('name').value,
            street: document.getElementById('street').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            zip_code: document.getElementById('zip').value
        };

        let billingAddress = { ...deliveryAddress }; // Default to delivery address
        if (!sameAsDeliveryCheckbox.checked) {
            billingAddress = {
                name: document.getElementById('billing-name').value,
                street: document.getElementById('billing-street').value,
                city: document.getElementById('billing-city').value,
                state: document.getElementById('billing-state').value,
                zip_code: document.getElementById('billing-zip').value
            };
        }

        const orderData = {
            deliveryAddress,
            billingAddress,
            cartItems: cart,
            totalAmount: parseFloat(checkoutTotalSpan.textContent)
        };

        try {
            const response = await fetch('/api/place-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData),
            });

            const result = await response.json();

            if (result.message === 'Order placed successfully') {
                alert('Order placed successfully!');
                localStorage.removeItem('cart'); // Clear cart after successful order
                window.location.href = '/'; // Redirect to home or an order confirmation page
            } else {
                alert('Failed to place order: ' + result.error);
            }
        } catch (error) {
            console.error('Error placing order:', error);
            alert('An error occurred while placing your order.');
        }
    });

    renderCheckoutSummary();
});
