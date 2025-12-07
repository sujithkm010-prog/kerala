const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'online_grocery.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            price REAL NOT NULL,
            image_url TEXT,
            category TEXT,
            stock INTEGER
        )`);

        // Insert dummy data if products table is empty
        db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
            if (err) {
                console.error("Error checking products table for dummy data:", err.message);
                return;
            }
            if (row.count === 0) {
                const insert = 'INSERT INTO products (name, description, price, image_url, category, stock) VALUES (?,?,?,?,?,?)';
                db.run(insert, ["Ponni Rice (5kg)", "Popular medium-grain rice", 250.00, "/images/ponni_rice.jpg", "Rice", 150]);
                db.run(insert, ["Matta Rice (5kg)", "Traditional Kerala red parboiled rice", 280.00, "/images/matta_rice.jpg", "Rice", 200]);
                db.run(insert, ["Basmati Rice (1kg)", "Premium long-grain fragrant rice", 120.00, "/images/basmati_rice.jpg", "Rice", 100]);
                db.run(insert, ["Toor Dal (1kg)", "Split pigeon peas", 90.00, "/images/toor_dal.jpg", "Dals", 180]);
                db.run(insert, ["Moong Dal (1kg)", "Split green gram", 110.00, "/images/moong_dal.jpg", "Dals", 160]);
                db.run(insert, ["Urad Dal (1kg)", "Black gram split", 100.00, "/images/urad_dal.jpg", "Dals", 140]);
                db.run(insert, ["Sugar (1kg)", "Refined white sugar", 42.00, "/images/sugar.jpg", "Staples", 250]);
                db.run(insert, ["Salt (1kg)", "Iodized common salt", 22.00, "/images/salt.jpg", "Staples", 300]);
                db.run(insert, ["Rice Powder (1kg)", "Fine rice flour for various dishes", 55.00, "/images/rice_powder.jpg", "Flours", 120]);
                db.run(insert, ["Wheat Powder (1kg)", "Whole wheat flour", 60.00, "/images/wheat_powder.jpg", "Flours", 130]);
                db.run(insert, ["Chilli Powder (200g)", "Spicy red chilli powder", 85.00, "/images/chilli_powder.jpg", "Spices", 90]);
                db.run(insert, ["Pepper Powder (100g)", "Black pepper powder", 120.00, "/images/pepper_powder.jpg", "Spices", 70]);
                db.run(insert, ["Turmeric Powder (200g)", "Pure turmeric powder", 60.00, "/images/turmeric_powder.jpg", "Spices", 100]);
                db.run(insert, ["Surf Excel Detergent (1kg)", "Washing powder", 120.00, "/images/surf_excel.jpg", "Household", 50]);
                db.run(insert, ["Dishwashing Liquid (500ml)", "Lemon scented dishwash", 80.00, "/images/dishwashing_liquid.jpg", "Household", 60]);
                db.run(insert, ["Coconut Oil (1L)", "Pure virgin coconut oil", 280.00, "/images/coconut_oil.jpg", "Oils", 90]);
                db.run(insert, ["Tea Powder (500g)", "Premium Kerala tea dust", 180.00, "/images/tea_powder.jpg", "Beverages", 100]);
                db.run(insert, ["Coffee Powder (200g)", "Filter coffee powder", 150.00, "/images/coffee_powder.jpg", "Beverages", 70]);
                db.run(insert, ["Parle-G Biscuits (Small)", "Classic glucose biscuits", 10.00, "/images/parle_g.jpg", "Biscuits", 200]);
                console.log("Dummy products inserted.");

                // Insert dummy discount data after products are inserted
                db.get("SELECT COUNT(*) as count FROM discounts", (err, row) => {
                    if (err) {
                        console.error("Error checking discounts table for dummy data:", err.message);
                        return;
                    }
                    if (row.count === 0) {
                        const insertDiscount = 'INSERT INTO discounts (product_id, discount_percentage, start_date, end_date) VALUES (?,?,?,?)';
                        const today = new Date().toISOString().split('T')[0];
                        const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
                        // Assuming IDs based on the order of insertion above
                        db.run(insertDiscount, [2, 12, today, tomorrow]); // Matta Rice
                        db.run(insertDiscount, [7, 8, today, tomorrow]); // Sugar
                        db.run(insertDiscount, [11, 15, today, tomorrow]); // Chilli Powder
                        db.run(insertDiscount, [14, 10, today, tomorrow]); // Surf Excel Detergent
                        console.log("Dummy discounts inserted.");
                    }
                });
            }
        });

        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS addresses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            street TEXT NOT NULL,
            city TEXT NOT NULL,
            state TEXT NOT NULL,
            zip_code TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            address_id INTEGER,
            order_date TEXT NOT NULL,
            total_amount REAL NOT NULL,
            status TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (address_id) REFERENCES addresses(id)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER,
            product_id INTEGER,
            quantity INTEGER NOT NULL,
            price_at_purchase REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS discounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER,
            discount_percentage REAL NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            FOREIGN KEY (product_id) REFERENCES products(id)
        )`);

        // Insert dummy discount data if discounts table is empty
        db.get("SELECT COUNT(*) as count FROM discounts", (err, row) => {
            if (err) {
                console.error("Error checking discounts table:", err.message);
                return;
            }
            if (row.count === 0) {
                const insertDiscount = 'INSERT INTO discounts (product_id, discount_percentage, start_date, end_date) VALUES (?,?,?,?)';
                // Assuming product IDs: Apples (1), Milk (2), Bread (3)
                const today = new Date().toISOString().split('T')[0];
                const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
                db.run(insertDiscount, [1, 15, today, tomorrow]); // 15% off Apples
                db.run(insertDiscount, [3, 10, today, tomorrow]); // 10% off Bread
                console.log("Dummy discounts inserted.");
            }
        });

    }
});

module.exports = db;
