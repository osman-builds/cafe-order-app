// Ember & Brew — Seed Dataset & Constants
window.EMBER_BREW_SEED = {
    promoCodes: {
        EMBER10: { type: 'percent', value: 10, label: '10% Welcome Discount' },
        BREW15:  { type: 'percent', value: 15, label: '15% Roaster Club Off' },
        SAVE5:   { type: 'fixed',   value: 5,  label: 'RM 5.00 Off Order' }
    },
    categories: [
        {
            id: 1,
            name: 'Hot Coffee',
            icon: 'flame',
            description: 'Small-batch espresso & velvety textured milk poured hot.'
        },
        {
            id: 2,
            name: 'Iced Coffee',
            icon: 'snowflake',
            description: 'Chilled single-origin espresso, slow cold brews & signature refreshers.'
        },
        {
            id: 3,
            name: 'Tea & Matcha',
            icon: 'leaf',
            description: 'First-harvest Uji ceremonial matcha & botanical loose-leaf infusions.'
        },
        {
            id: 4,
            name: 'Pastries & Cakes',
            icon: 'croissant',
            description: '72-hour French butter laminated viennoiserie & artisan cakes.'
        }
    ],
    products: [
        {
            id: 1,
            name: 'Single-Origin Espresso',
            category_id: 1,
            price: 8.50,
            stock: 50,
            calories: 15,
            badge: 'Single Origin',
            featured: true,
            customizableDrink: true,
            description: 'Rich Ethiopian Yirgacheffe double shot with notes of dark cocoa, bergamot, and toasted hazelnut.',
            image_url: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 2,
            name: 'Velvet Cappuccino',
            category_id: 1,
            price: 12.00,
            stock: 45,
            calories: 120,
            badge: 'Classic',
            featured: false,
            customizableDrink: true,
            description: 'Equal parts double espresso, steamed milk, and airy micro-foam dusted with organic raw cacao.',
            image_url: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 3,
            name: 'Ember Honey Cinnamon Latte',
            category_id: 1,
            price: 13.50,
            stock: 40,
            calories: 185,
            badge: 'Signature',
            featured: true,
            customizableDrink: true,
            description: 'House-roasted espresso infused with wildflower honey, Ceylon cinnamon, and silky textured milk.',
            image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 4,
            name: 'Artisan Flat White',
            category_id: 1,
            price: 13.00,
            stock: 35,
            calories: 135,
            badge: '',
            featured: false,
            customizableDrink: true,
            description: 'Double ristretto topped with glossy velvety steamed milk for a bold coffee-forward finish.',
            image_url: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 5,
            name: 'Iced Long Black Americano',
            category_id: 2,
            price: 10.00,
            stock: 60,
            calories: 15,
            badge: 'Refreshing',
            featured: false,
            customizableDrink: true,
            description: 'Double espresso poured over crystal-clear ice and filtered spring water for crisp citrus clarity.',
            image_url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 6,
            name: 'Iced Salted Caramel Macchiato',
            category_id: 2,
            price: 15.50,
            stock: 30,
            calories: 240,
            badge: 'Bestseller',
            featured: true,
            customizableDrink: true,
            description: 'Chilled milk layered with Madagascar vanilla, espresso, and house-made sea-salt caramel drizzle.',
            image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 7,
            name: '18-Hour Slow Cold Brew',
            category_id: 2,
            price: 14.00,
            stock: 25,
            calories: 20,
            badge: 'Small Batch',
            featured: false,
            customizableDrink: true,
            description: 'Coarse-ground Kenyan & Colombian beans steeped cold for 18 hours—ultra-smooth with zero bitterness.',
            image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 8,
            name: 'Uji Ceremonial Matcha Latte',
            category_id: 3,
            price: 14.50,
            stock: 35,
            calories: 165,
            badge: 'Bestseller',
            featured: true,
            customizableDrink: true,
            description: 'First-harvest stone-ground Uji matcha hand-whisked to order over creamy milk, hot or iced.',
            image_url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 9,
            name: 'Imperial Earl Grey Botanical Tea',
            category_id: 3,
            price: 9.50,
            stock: 50,
            calories: 5,
            badge: 'Organic',
            featured: false,
            customizableDrink: true,
            description: 'High-grown black tea leaves scented with cold-pressed Calabrian bergamot and blue cornflower.',
            image_url: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 10,
            name: 'French Cultured Butter Croissant',
            category_id: 4,
            price: 9.00,
            stock: 20,
            calories: 290,
            badge: 'Fresh Baked',
            featured: false,
            customizableDrink: false,
            description: '72-hour laminated pastry baked golden every morning with honeycomb layers and French butter.',
            image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 11,
            name: 'Valrhona Dark Fudge Brownie',
            category_id: 4,
            price: 11.50,
            stock: 18,
            calories: 360,
            badge: 'Indulgent',
            featured: false,
            customizableDrink: false,
            description: '70% dark chocolate brownie with a crackly top, fudgy center, and flaky Maldon sea salt.',
            image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 12,
            name: 'San Sebastián Burnt Cheesecake',
            category_id: 4,
            price: 16.00,
            stock: 9,
            calories: 410,
            badge: "Chef's Pick",
            featured: true,
            customizableDrink: false,
            description: 'Caramelized Basque crust giving way to a cloud-like vanilla bean cream cheese custard center.',
            image_url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80'
        }
    ],
    customers: [
        { id: 1, name: 'Abdullahi Osman', email: 'abdullahi.osman@example.com', phone: '+60 12-345 6789' },
        { id: 2, name: 'Amara Okafor',    email: 'amara.okafor@example.com',    phone: '+60 13-456 7890' },
        { id: 3, name: 'Liam Carter',     email: 'liam.carter@example.com',     phone: '+60 14-567 8901' },
        { id: 4, name: 'Sofia Morales',   email: 'sofia.morales@example.com',   phone: '+60 16-678 9012' },
        { id: 5, name: 'Kwame Mensah',    email: 'kwame.mensah@example.com',    phone: '+60 17-789 0123' }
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
                { product_id: 3, quantity: 2, unit_price: 13.50, options: 'Regular · Oat Milk · 70% Sweet' },
                { product_id: 12, quantity: 1, unit_price: 16.00, options: 'Warmed · Dine-In Plate' }
            ]
        },
        {
            id: 2,
            order_no: 'ORD-1002',
            order_date: '2026-11-29',
            status: 'Completed',
            type: 'Takeaway',
            payment: 'DuitNow QR',
            customer_id: 2,
            discount: 3.10,
            items: [
                { product_id: 6, quantity: 2, unit_price: 15.50, options: 'Regular · Full Cream · 100% Sweet' }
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
                { product_id: 8, quantity: 1, unit_price: 17.00, options: 'Regular · Oat Milk (+RM2.50) · 70% Sweet' },
                { product_id: 10, quantity: 2, unit_price: 9.00, options: 'Toasted Warm' }
            ]
        },
        {
            id: 4,
            order_no: 'ORD-1004',
            order_date: '2026-12-01',
            status: 'Ready',
            type: 'Takeaway',
            payment: 'DuitNow QR',
            customer_id: 4,
            discount: 0,
            items: [
                { product_id: 7, quantity: 1, unit_price: 14.00, options: 'Regular · Black · Less Ice' },
                { product_id: 11, quantity: 1, unit_price: 11.50, options: 'Standard' }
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
                { product_id: 2, quantity: 2, unit_price: 12.00, options: 'Regular · Full Cream' },
                { product_id: 10, quantity: 1, unit_price: 9.00, options: 'Toasted Warm' }
            ]
        },
        {
            id: 6,
            order_no: 'ORD-1006',
            order_date: '2026-12-02',
            status: 'Pending',
            type: 'Dine-In',
            payment: 'DuitNow QR',
            customer_id: 1,
            discount: 0,
            items: [
                { product_id: 1, quantity: 1, unit_price: 8.50, options: 'Double Shot' },
                { product_id: 6, quantity: 1, unit_price: 17.50, options: 'Large (+RM2.00) · Full Cream' },
                { product_id: 12, quantity: 1, unit_price: 16.00, options: 'Chef Plate' }
            ]
        }
    ]
};
