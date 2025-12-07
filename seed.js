const db = require('./database');

// Ensure the database tables are created before seeding
db.on('open', () => {
    db.serialize(() => {
        // Clear existing products (optional, for development)
        db.run('DELETE FROM Products', (err) => {
            if (err) {
                console.error('Error deleting existing products:', err.message);
            }
        });

        // Insert sample products
        const insertProductStmt = db.prepare('INSERT INTO Products (name, description, price, image_url, category, stock_quantity) VALUES (?, ?, ?, ?, ?, ?)');

        const products = [
            {
                name: 'Organic Apples',
                description: 'Fresh, crisp organic apples.',
                price: 2.99,
                image_url: 'https://via.placeholder.com/150/FF5733/FFFFFF?text=Apples',
                category: 'Fruits',
                stock_quantity: 100
            },
            {
                name: 'Whole Milk',
                description: '1 Gallon of fresh whole milk.',
                price: 3.49,
                image_url: 'https://via.placeholder.com/150/33FF57/FFFFFF?text=Milk',
                category: 'Dairy',
                stock_quantity: 50
            },
            {
                name: 'Artisan Bread',
                description: 'Freshly baked sourdough bread.',
                price: 4.25,
                image_url: 'https://via.placeholder.com/150/3357FF/FFFFFF?text=Bread',
                category: 'Bakery',
                stock_quantity: 30
            },
            {
                name: 'Free-Range Eggs',
                description: 'Dozen large brown eggs.',
                price: 5.00,
                image_url: 'https://via.placeholder.com/150/FFFF33/000000?text=Eggs',
                category: 'Dairy',
                stock_quantity: 70
            },
            {
                name: 'Organic Broccoli',
                description: 'Fresh organic broccoli florets.',
                price: 2.50,
                image_url: 'https://via.placeholder.com/150/33FFCC/FFFFFF?text=Broccoli',
                category: 'Vegetables',
                stock_quantity: 80
            }
        ];

        products.forEach(product => {
            insertProductStmt.run(product.name, product.description, product.price, product.image_url, product.category, product.stock_quantity);
        });

        insertProductStmt.finalize();

        console.log('Sample products inserted into the database.');

        // Close the database connection after seeding
        db.close((err) => {
            if (err) {
                console.error('Error closing database after seeding:', err.message);
            }
            console.log('Database connection closed after seeding.');
        });
    });
});
