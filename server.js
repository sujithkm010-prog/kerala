const express = require('express');
const path = require('path');
const db = require('./database'); // Import the database connection

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Basic route for the homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route for the checkout page
app.get('/checkout', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'checkout.html'));
});

// Middleware to parse JSON bodies
app.use(express.json());

// API endpoint to place an order
app.post('/api/place-order', (req, res) => {
    const { deliveryAddress, billingAddress, cartItems, totalAmount } = req.body;

    if (!cartItems || cartItems.length === 0) {
        return res.status(400).json({ error: 'Cart is empty.' });
    }

    db.serialize(() => {
        db.run("BEGIN TRANSACTION;");

        // Insert delivery address
        db.run(
            'INSERT INTO addresses (street, city, state, zip_code) VALUES (?, ?, ?, ?)',
            [deliveryAddress.street, deliveryAddress.city, deliveryAddress.state, deliveryAddress.zip_code],
            function(err) {
                if (err) {
                    db.run("ROLLBACK;");
                    return res.status(500).json({ error: err.message });
                }
                const deliveryAddressId = this.lastID;

                // For simplicity, we're not handling users yet, so user_id will be null for now.
                // In a real app, you'd get the user_id from the authenticated session.
                const userId = null; 

                // Insert order
                db.run(
                    'INSERT INTO orders (user_id, address_id, order_date, total_amount, status) VALUES (?, ?, ?, ?, ?)',
                    [userId, deliveryAddressId, new Date().toISOString(), totalAmount, 'pending'],
                    function(err) {
                        if (err) {
                            db.run("ROLLBACK;");
                            return res.status(500).json({ error: err.message });
                        }
                        const orderId = this.lastID;

                        // Insert order items
                        const stmt = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)');
                        cartItems.forEach(item => {
                            stmt.run(orderId, item.id, item.quantity, item.price);
                        });
                        stmt.finalize();

                        db.run("COMMIT;", (err) => {
                            if (err) {
                                return res.status(500).json({ error: err.message });
                            }
                            res.json({ message: 'Order placed successfully', orderId: orderId });
                        });
                    }
                );
            }
        );
    });
});

// API endpoint to get daily special discounts
app.get('/api/daily-specials', (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const query = `
        SELECT p.id, p.name, p.price, p.image_url, d.discount_percentage
        FROM products p
        JOIN discounts d ON p.id = d.product_id
        WHERE d.start_date <= ? AND d.end_date >= ?
    `;
    db.all(query, [today, today], (err, rows) => {
        if (err) {
            res.status(400).json({"error": err.message});
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

// API endpoint to get all products
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) {
            res.status(400).json({"error": err.message});
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});
