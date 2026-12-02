// Ember & Brew — Seed Dataset & Constants (USD · Nationality-Neutral Specialty Café)
window.EMBER_BREW_SEED = {
    promoCodes: {
        EMBER10: { type: 'percent', value: 10, label: '10% Welcome Discount' },
        BREW15:  { type: 'percent', value: 15, label: '15% Roaster Club Off' },
        SAVE5:   { type: 'fixed',   value: 5,  label: '$5.00 Off Order' }
    },
    categories: [
        {
            id: 1,
            name: 'Hot Coffee',
            icon: 'flame',
            description: 'Small-batch roasted espresso and velvety steamed milk beverages.'
        },
        {
            id: 2,
            name: 'Iced Coffee',
            icon: 'snowflake',
            description: 'Chilled espresso, slow-steeped cold brews, and signature iced coffees.'
        },
        {
            id: 3,
            name: 'Tea & Matcha',
            icon: 'leaf',
            description: 'Ceremonial stone-ground matcha lattes and botanical loose-leaf teas.'
        },
        {
            id: 4,
            name: 'Pastries & Cakes',
            icon: 'croissant',
            description: '72-hour laminated butter croissants, fudge brownies, and artisan cakes.'
        }
    ],
    products: [
        {
            id: 1,
            name: 'House Reserve Espresso',
            category_id: 1,
            price: 3.50,
            stock: 50,
            calories: 15,
            badge: 'House Roast',
            featured: true,
            customizableDrink: true,
            description: 'Rich double-shot espresso with notes of dark cocoa, roasted hazelnut, and golden crema.',
            image_url: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 2,
            name: 'Velvet Cappuccino',
            category_id: 1,
            price: 4.75,
            stock: 45,
            calories: 120,
            badge: 'Classic',
            featured: false,
            customizableDrink: true,
            description: 'Equal parts double espresso, steamed milk, and airy micro-foam dusted with organic raw cocoa.',
            image_url: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 3,
            name: 'Ember Honey Cinnamon Latte',
            category_id: 1,
            price: 5.50,
            stock: 40,
            calories: 185,
            badge: 'Signature',
            featured: true,
            customizableDrink: true,
            description: 'House-roasted espresso infused with wildflower honey, warm cinnamon spice, and silky steamed milk.',
            image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 4,
            name: 'Artisan Flat White',
            category_id: 1,
            price: 5.00,
            stock: 35,
            calories: 135,
            badge: '',
            featured: false,
            customizableDrink: true,
            description: 'Double ristretto topped with glossy velvety micro-foam for a smooth, coffee-forward finish.',
            image_url: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 5,
            name: 'Iced Long Black Americano',
            category_id: 2,
            price: 4.25,
            stock: 60,
            calories: 15,
            badge: 'Refreshing',
            featured: false,
            customizableDrink: true,
            description: 'Double espresso poured over crystal-clear ice and filtered water for crisp, bright clarity.',
            image_url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 6,
            name: 'Iced Salted Caramel Macchiato',
            category_id: 2,
            price: 5.95,
            stock: 30,
            calories: 240,
            badge: 'Bestseller',
            featured: true,
            customizableDrink: true,
            description: 'Chilled milk layered with pure vanilla bean, bold espresso, and house-made sea-salt caramel drizzle.',
            image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 7,
            name: '18-Hour Slow Cold Brew',
            category_id: 2,
            price: 5.25,
            stock: 25,
            calories: 20,
            badge: 'Small Batch',
            featured: false,
            customizableDrink: true,
            description: 'Coarse-ground specialty Arabica steeped cold for 18 hours—ultra-smooth with zero bitterness.',
            image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 8,
            name: 'Ceremonial Matcha Latte',
            category_id: 3,
            price: 5.75,
            stock: 35,
            calories: 165,
            badge: 'Bestseller',
            featured: true,
            customizableDrink: true,
            description: 'First-harvest stone-ground ceremonial matcha hand-whisked to order over creamy milk, hot or iced.',
            image_url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 9,
            name: 'Botanical Earl Grey Tea',
            category_id: 3,
            price: 3.95,
            stock: 50,
            calories: 5,
            badge: 'Organic',
            featured: false,
            customizableDrink: true,
            description: 'Whole-leaf black tea infused with cold-pressed citrus bergamot oil and blue cornflower petals.',
            image_url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 10,
            name: 'Artisan Butter Croissant',
            category_id: 4,
            price: 4.25,
            stock: 20,
            calories: 290,
            badge: 'Fresh Baked',
            featured: false,
            customizableDrink: false,
            description: '72-hour laminated pastry baked golden every morning with flaky honeycomb layers and cultured butter.',
            image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 11,
            name: 'Dark Chocolate Fudge Brownie',
            category_id: 4,
            price: 4.75,
            stock: 18,
            calories: 360,
            badge: 'Indulgent',
            featured: false,
            customizableDrink: false,
            description: '70% dark cocoa brownie with a crackly top, fudgy center, and a pinch of flaky sea salt.',
            image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 12,
            name: 'Caramelized Burnt Cheesecake',
            category_id: 4,
            price: 6.95,
            stock: 9,
            calories: 410,
            badge: "Chef's Pick",
            featured: true,
            customizableDrink: false,
            description: 'Deeply caramelized crust giving way to a cloud-like vanilla bean cream cheese custard center.',
            image_url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80'
        }
    ],
    customers: [
        { id: 1, name: 'Abdullahi Osman', email: 'abdullahi.osman@example.com', phone: '+1 (555) 234-5678' },
        { id: 2, name: 'Amara Okafor',    email: 'amara.okafor@example.com',    phone: '+1 (555) 345-6789' },
        { id: 3, name: 'Liam Carter',     email: 'liam.carter@example.com',     phone: '+1 (555) 456-7890' },
        { id: 4, name: 'Sofia Morales',   email: 'sofia.morales@example.com',   phone: '+1 (555) 567-8901' },
        { id: 5, name: 'Kwame Mensah',    email: 'kwame.mensah@example.com',    phone: '+1 (555) 678-9012' }
    ],
    orders: [
        {
            id: 1,
            order_no: 'ORD-1001',
            order_date: '2026-11-28',
            status: 'Completed',
            type: 'Dine-In',
            payment: 'Card',
            customer_id: 1,
            discount: 0,
            items: [
                { product_id: 3, quantity: 2, unit_price: 5.50, options: 'Regular · Oat Milk · 70% Less Sweet' },
                { product_id: 12, quantity: 1, unit_price: 6.95, options: 'Warmed · Dine-In Plate' }
            ]
        },
        {
            id: 2,
            order_no: 'ORD-1002',
            order_date: '2026-11-29',
            status: 'Completed',
            type: 'Takeaway',
            payment: 'Apple Pay',
            customer_id: 2,
            discount: 1.19,
            items: [
                { product_id: 6, quantity: 2, unit_price: 5.95, options: 'Regular · Whole Milk · 100% Regular' }
            ]
        },
        {
            id: 3,
            order_no: 'ORD-1003',
            order_date: '2026-11-30',
            status: 'Completed',
            type: 'Dine-In',
            payment: 'Card',
            customer_id: 3,
            discount: 0,
            items: [
                { product_id: 8, quantity: 1, unit_price: 6.50, options: 'Regular · Oat Milk (+$0.75) · 70% Less Sweet' },
                { product_id: 10, quantity: 2, unit_price: 4.25, options: 'Warmed in Oven' }
            ]
        },
        {
            id: 4,
            order_no: 'ORD-1004',
            order_date: '2026-12-01',
            status: 'Ready',
            type: 'Takeaway',
            payment: 'Apple Pay',
            customer_id: 4,
            discount: 0,
            items: [
                { product_id: 7, quantity: 1, unit_price: 5.25, options: 'Regular · Black · Light Ice' },
                { product_id: 11, quantity: 1, unit_price: 4.75, options: 'Standard Serve' }
            ]
        },
        {
            id: 5,
            order_no: 'ORD-1005',
            order_date: '2026-12-02',
            status: 'Preparing',
            type: 'Dine-In',
            payment: 'Cash',
            customer_id: 5,
            discount: 0,
            items: [
                { product_id: 2, quantity: 2, unit_price: 4.75, options: 'Regular · Whole Milk' },
                { product_id: 10, quantity: 1, unit_price: 4.25, options: 'Warmed in Oven' }
            ]
        },
        {
            id: 6,
            order_no: 'ORD-1006',
            order_date: '2026-12-02',
            status: 'Pending',
            type: 'Dine-In',
            payment: 'Apple Pay',
            customer_id: 1,
            discount: 0,
            items: [
                { product_id: 1, quantity: 1, unit_price: 3.50, options: 'Double Shot' },
                { product_id: 6, quantity: 1, unit_price: 6.95, options: 'Large (+$1.00) · Whole Milk' },
                { product_id: 12, quantity: 1, unit_price: 6.95, options: 'Chef Plate' }
            ]
        }
    ]
};
