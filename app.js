// Ember & Brew — Fullstack Interactive Portfolio App Engine (LocalStorage + Chart.js)
(function () {
    const STORAGE_KEY = 'ember_brew_studio_usd_v2';
    const FALLBACK_IMG = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80';

    // Global delegated fallback for broken images (avoids inline onerror handlers on non-interactive <img> tags)
    globalThis.addEventListener('error', function (event) {
        const target = event.target;
        if (target && target.tagName === 'IMG' && target.src !== FALLBACK_IMG) {
            target.src = FALLBACK_IMG;
        }
    }, true);

    function cloneSeed() {
        return structuredClone(globalThis.EMBER_BREW_SEED);
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return cloneSeed();
            const parsed = JSON.parse(raw);
            if (!parsed.products || !parsed.categories || !parsed.orders || !parsed.customers) {
                return cloneSeed();
            }
            return parsed;
        } catch {
            return cloneSeed();
        }
    }

    const state = {
        db: loadState(),
        view: 'storefront',
        adminTab: 'products',
        dark: localStorage.getItem('ember_brew_dark') === '1',
        storeFilter: {
            category: 'all',
            search: '',
            sort: 'featured'
        },
        posFilter: {
            category: 'all',
            search: ''
        },
        cart: [],
        cartMeta: {
            promoCode: '',
            appliedPromo: null,
            type: 'Dine-In',
            payment: 'Apple Pay',
            customerMode: 'existing',
            customerId: 1,
            guestName: '',
            guestEmail: '',
            guestPhone: ''
        },
        posTicket: {
            items: [],
            customerId: 1,
            type: 'Dine-In',
            payment: 'Card',
            staffDiscount: false,
            cashTendered: ''
        },
        customizer: {
            product: null,
            size: 'Regular',
            milk: 'Whole Milk',
            sweetness: '100% Regular',
            note: '',
            qty: 1
        },
        activeReceiptOrderId: null,
        editingProduct: null,
        editingCategory: null,
        editingCustomer: null
    };

    let categoryChartInstance = null;
    let topItemsChartInstance = null;

    function saveDb() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.db));
    }

    function fmtUSD(val) {
        return '$' + Number(val || 0).toFixed(2);
    }

    function esc(str) {
        return String(str ?? '')
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;');
    }

    function safeImageUrl(url) {
        if (!url) return FALLBACK_IMG;
        try {
            const parsed = new URL(String(url));
            if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                return parsed.href;
            }
        } catch {
            // reject invalid or non-http(s) URLs such as javascript:
        }
        return FALLBACK_IMG;
    }

    function getCategory(id) {
        return state.db.categories.find(c => Number(c.id) === Number(id)) || { name: 'Uncategorized' };
    }

    function getProduct(id) {
        return state.db.products.find(p => Number(p.id) === Number(id));
    }

    function getCustomer(id) {
        return state.db.customers.find(c => Number(c.id) === Number(id)) || { name: 'Walk-in Guest', email: '-', phone: '-' };
    }

    function calcOrderTotals(order) {
        const subtotal = (order.items || []).reduce((sum, item) => {
            const p = getProduct(item.product_id);
            const fallbackPrice = p ? Number(p.price) : 0;
            const price = item.unit_price === undefined ? fallbackPrice : Number(item.unit_price);
            return sum + price * Number(item.quantity);
        }, 0);
        const discount = Number(order.discount || 0);
        const taxable = Math.max(0, subtotal - discount);
        const tax = taxable * 0.08;
        const grand = taxable + tax;
        return { subtotal, discount, tax, grand };
    }

    function getToastColors(type) {
        if (type === 'error') return 'bg-red-600 text-white';
        if (type === 'info') return 'bg-stone-900 text-amber-200 dark:bg-stone-800';
        return 'bg-emerald-700 text-white';
    }

    function toast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const el = document.createElement('div');
        el.className = `px-4 py-3 rounded-2xl shadow-xl text-sm font-medium flex items-center gap-2.5 animate-fade-up ${getToastColors(type)}`;
        el.innerHTML = `<span>${esc(message)}</span>`;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.25s ease';
            setTimeout(() => el.remove(), 260);
        }, 2800);
    }

    function applyTheme() {
        document.documentElement.classList.toggle('dark', state.dark);
        localStorage.setItem('ember_brew_dark', state.dark ? '1' : '0');
        const icon = document.getElementById('themeIconLabel');
        if (icon) icon.textContent = state.dark ? '☀ Light' : '☾ Dark';
    }

    function nextOrderNo() {
        const nums = state.db.orders.map(o => {
            const m = /(\d+)/.exec(String(o.order_no));
            return m ? Number.parseInt(m[1], 10) : 1000;
        });
        const max = nums.length ? Math.max(...nums) : 1000;
        return 'ORD-' + (max + 1);
    }

    function nextId(arr) {
        return arr.length ? Math.max(...arr.map(x => Number(x.id))) + 1 : 1;
    }

    function computePromoDiscount(subtotal, promo) {
        if (!promo) return 0;
        const raw = promo.type === 'percent' ? (subtotal * promo.value) / 100 : promo.value;
        return Math.min(subtotal, Number(raw.toFixed(2)));
    }

    globalThis.EB = {
        toggleMobileMenu(forceOpen) {
            const menu = document.getElementById('mobileNavMenu');
            const btn = document.getElementById('mobileMenuBtn');
            const openIcon = document.getElementById('hamburgerIcon');
            const closeIcon = document.getElementById('closeMenuIcon');
            if (!menu) return;
            const shouldOpen = forceOpen === undefined ? menu.classList.contains('hidden') : forceOpen;
            menu.classList.toggle('hidden', !shouldOpen);
            if (btn) btn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
            if (openIcon) openIcon.classList.toggle('hidden', shouldOpen);
            if (closeIcon) closeIcon.classList.toggle('hidden', !shouldOpen);
        },
        setView(view) {
            state.view = view;
            this.toggleMobileMenu(false);
            renderAll();
            globalThis.scrollTo({ top: 0, behavior: 'smooth' });
        },
        setAdminTab(tab) {
            state.adminTab = tab;
            renderMain();
        },
        toggleTheme() {
            state.dark = !state.dark;
            applyTheme();
            if (state.view === 'admin') {
                setTimeout(renderCharts, 60);
            }
        },
        resetDemo() {
            if (!confirm('Reset Ember & Brew demo data back to the original seeded state?')) return;
            localStorage.removeItem(STORAGE_KEY);
            state.db = cloneSeed();
            state.cart = [];
            state.posTicket.items = [];
            saveDb();
            renderAll();
            toast('Demo database restored to initial state.', 'info');
        },

        setStoreCategory(cat) {
            state.storeFilter.category = cat;
            renderMain();
        },
        setStoreSearch(val) {
            state.storeFilter.search = val;
            renderStoreGridOnly();
        },
        setStoreSort(val) {
            state.storeFilter.sort = val;
            renderStoreGridOnly();
        },
        quickAdd(productId) {
            const product = getProduct(productId);
            if (!product) return;
            if (product.stock <= 0) return toast('Sorry, this item is currently sold out.', 'error');
            const options = product.customizableDrink ? 'Regular · Whole Milk · 100% Regular' : 'Standard Serve';
            addToCartItem(product, Number(product.price), options, 1);
            toast(`Added ${product.name} to your cart!`);
        },
        openCustomizer(productId) {
            const product = getProduct(productId);
            if (!product) return;
            state.customizer = {
                product,
                size: 'Regular',
                milk: 'Whole Milk',
                sweetness: '100% Regular',
                note: '',
                qty: 1
            };
            renderCustomizerModal();
            document.getElementById('customizerModal').classList.remove('hidden');
        },
        closeCustomizer() {
            document.getElementById('customizerModal').classList.add('hidden');
        },
        updateCustomizerField(field, value) {
            state.customizer[field] = value;
            renderCustomizerModal();
        },
        stepCustomizerQty(delta) {
            state.customizer.qty = Math.max(1, state.customizer.qty + delta);
            renderCustomizerModal();
        },
        confirmCustomizerAdd() {
            const c = state.customizer;
            if (!c.product) return;
            let unit = Number(c.product.price);
            const parts = [];
            if (c.product.customizableDrink) {
                if (c.size === 'Large') {
                    unit += 1;
                    parts.push('Large (+$1.00)');
                } else {
                    parts.push('Regular');
                }
                if (c.milk === 'Oat Milk' || c.milk === 'Almond Milk') {
                    unit += 0.75;
                    parts.push(`${c.milk} (+$0.75)`);
                } else {
                    parts.push(c.milk);
                }
                parts.push(c.sweetness);
            } else {
                parts.push(c.size === 'Warmed' ? 'Warmed in Oven' : 'Fresh Counter Serve');
            }
            if (c.note.trim()) parts.push(`Note: ${c.note.trim()}`);
            addToCartItem(c.product, unit, parts.join(' · '), c.qty);
            this.closeCustomizer();
            this.toggleCart(true);
            toast(`${c.product.name} customized & added!`);
        },

        toggleCart(open) {
            const drawer = document.getElementById('cartDrawer');
            if (!drawer) return;
            const show = open === undefined ? drawer.classList.contains('hidden') : open;
            drawer.classList.toggle('hidden', !show);
            if (show) renderCartDrawer();
        },
        stepCartItem(idx, delta) {
            const item = state.cart[idx];
            if (!item) return;
            item.quantity += delta;
            if (item.quantity <= 0) state.cart.splice(idx, 1);
            renderHeaderCounts();
            renderCartDrawer();
        },
        applyPromo() {
            const input = document.getElementById('promoInput');
            const code = (input ? input.value : '').trim().toUpperCase();
            if (!code) {
                state.cartMeta.appliedPromo = null;
                state.cartMeta.promoCode = '';
                renderCartDrawer();
                return;
            }
            const promo = state.db.promoCodes[code];
            if (!promo) {
                toast('Invalid promo code. Try EMBER10, BREW15, or SAVE5.', 'error');
                return;
            }
            state.cartMeta.promoCode = code;
            state.cartMeta.appliedPromo = promo;
            toast(`Promo ${code} applied: ${promo.label}!`);
            renderCartDrawer();
        },
        setCartMeta(key, val) {
            state.cartMeta[key] = val;
            renderCartDrawer();
        },
        submitStoreCheckout() {
            if (!state.cart.length) return toast('Your cart is empty.', 'error');

            let customerId = Number(state.cartMeta.customerId);
            if (state.cartMeta.customerMode === 'new') {
                const name = (document.getElementById('guestNameInput')?.value || '').trim();
                const email = (document.getElementById('guestEmailInput')?.value || '').trim();
                const phone = (document.getElementById('guestPhoneInput')?.value || '').trim();
                if (!name || !email || !phone) {
                    return toast('Please enter your name, email, and phone number.', 'error');
                }
                const existing = state.db.customers.find(c => c.email.toLowerCase() === email.toLowerCase());
                if (existing) {
                    customerId = existing.id;
                } else {
                    customerId = nextId(state.db.customers);
                    state.db.customers.push({ id: customerId, name, email, phone });
                }
            }

            const subtotal = state.cart.reduce((s, i) => s + i.unit_price * i.quantity, 0);
            const discount = computePromoDiscount(subtotal, state.cartMeta.appliedPromo);

            const newOrder = {
                id: nextId(state.db.orders),
                order_no: nextOrderNo(),
                order_date: new Date().toISOString().slice(0, 10),
                status: 'Pending',
                type: state.cartMeta.type,
                payment: state.cartMeta.payment,
                customer_id: customerId,
                discount,
                items: state.cart.map(i => ({
                    product_id: i.product_id,
                    quantity: i.quantity,
                    unit_price: i.unit_price,
                    options: i.options
                }))
            };

            newOrder.items.forEach(item => {
                const prod = getProduct(item.product_id);
                if (prod) prod.stock = Math.max(0, Number(prod.stock) - Number(item.quantity));
            });

            state.db.orders.unshift(newOrder);
            state.cart = [];
            state.cartMeta.appliedPromo = null;
            state.cartMeta.promoCode = '';
            saveDb();

            this.toggleCart(false);
            renderAll();
            this.openReceipt(newOrder.id);
            toast(`Order ${newOrder.order_no} sent to Cashier & Kitchen queue!`);
        },

        setPosCategory(cat) {
            state.posFilter.category = cat;
            renderMain();
        },
        setPosSearch(val) {
            state.posFilter.search = val;
            renderPosGridOnly();
        },
        posAddItem(productId) {
            const p = getProduct(productId);
            if (!p) return;
            if (p.stock <= 0) return toast(`${p.name} is out of stock!`, 'error');
            const existing = state.posTicket.items.find(i => i.product_id === p.id);
            if (existing) {
                existing.quantity += 1;
            } else {
                state.posTicket.items.push({
                    product_id: p.id,
                    quantity: 1,
                    unit_price: Number(p.price),
                    options: 'Counter Serve'
                });
            }
            renderPosTicketOnly();
        },
        posStepQty(idx, delta) {
            const item = state.posTicket.items[idx];
            if (!item) return;
            item.quantity += delta;
            if (item.quantity <= 0) state.posTicket.items.splice(idx, 1);
            renderPosTicketOnly();
        },
        posClearTicket() {
            state.posTicket.items = [];
            state.posTicket.cashTendered = '';
            renderPosTicketOnly();
        },
        posSetField(field, val) {
            state.posTicket[field] = val;
            renderPosTicketOnly();
        },
        posChargeOrder() {
            if (!state.posTicket.items.length) return toast('Add at least one item to the POS ticket.', 'error');
            const subtotal = state.posTicket.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
            const discount = state.posTicket.staffDiscount ? Number((subtotal * 0.1).toFixed(2)) : 0;

            const order = {
                id: nextId(state.db.orders),
                order_no: nextOrderNo(),
                order_date: new Date().toISOString().slice(0, 10),
                status: 'Preparing',
                type: state.posTicket.type,
                payment: state.posTicket.payment,
                customer_id: Number(state.posTicket.customerId),
                discount,
                items: structuredClone(state.posTicket.items)
            };

            order.items.forEach(item => {
                const prod = getProduct(item.product_id);
                if (prod) prod.stock = Math.max(0, Number(prod.stock) - Number(item.quantity));
            });

            state.db.orders.unshift(order);
            state.posTicket.items = [];
            state.posTicket.cashTendered = '';
            saveDb();
            renderAll();
            this.openReceipt(order.id);
            toast(`POS Ticket ${order.order_no} charged & sent to kitchen!`);
        },

        advanceOrderStatus(orderId) {
            const order = state.db.orders.find(o => Number(o.id) === Number(orderId));
            if (!order) return;
            const flow = ['Pending', 'Preparing', 'Ready', 'Completed'];
            const idx = flow.indexOf(order.status);
            if (idx >= 0 && idx < flow.length - 1) {
                order.status = flow[idx + 1];
                saveDb();
                renderAll();
                if (state.activeReceiptOrderId === order.id) {
                    renderReceiptModal(order);
                }
                toast(`${order.order_no} moved to ${order.status}.`);
            }
        },
        setOrderStatus(orderId, status) {
            const order = state.db.orders.find(o => Number(o.id) === Number(orderId));
            if (!order) return;
            order.status = status;
            saveDb();
            renderAll();
            toast(`${order.order_no} status updated to ${status}.`);
        },
        openLatestOrderTracker() {
            if (!state.db.orders.length) return toast('No orders yet!', 'info');
            this.openReceipt(state.db.orders[0].id);
        },
        openReceipt(orderId) {
            const order = state.db.orders.find(o => Number(o.id) === Number(orderId));
            if (!order) return;
            state.activeReceiptOrderId = order.id;
            renderReceiptModal(order);
            document.getElementById('receiptModal').classList.remove('hidden');
        },
        closeReceipt() {
            state.activeReceiptOrderId = null;
            document.getElementById('receiptModal').classList.add('hidden');
        },

        adjustStock(productId, delta) {
            const p = getProduct(productId);
            if (!p) return;
            p.stock = Math.max(0, Number(p.stock) + delta);
            saveDb();
            renderMain();
        },
        openProductModal(productId = null) {
            state.editingProduct = productId ? structuredClone(getProduct(productId)) : {
                id: null,
                name: '',
                category_id: state.db.categories[0]?.id || 1,
                price: '',
                stock: 25,
                badge: '',
                customizableDrink: true,
                description: '',
                image_url: ''
            };
            renderAdminCrudModal('product');
        },
        saveProductForm(e) {
            e.preventDefault();
            const f = e.target;
            const name = f.name.value.trim();
            const price = Number.parseFloat(f.price.value);
            const stock = Number.parseInt(f.stock.value, 10);
            const category_id = Number.parseInt(f.category_id.value, 10);
            const badge = f.badge.value.trim();
            const image_url = safeImageUrl(f.image_url.value.trim());
            const description = f.description.value.trim();
            const customizableDrink = f.customizableDrink.checked;

            if (!name || Number.isNaN(price) || price <= 0 || Number.isNaN(stock) || stock < 0) {
                return toast('Please enter a valid name, price, and stock.', 'error');
            }

            if (state.editingProduct?.id) {
                const existing = getProduct(state.editingProduct.id);
                Object.assign(existing, { name, price, stock, category_id, badge, image_url, description, customizableDrink });
                toast(`Updated "${name}".`);
            } else {
                state.db.products.unshift({
                    id: nextId(state.db.products),
                    name,
                    price,
                    stock,
                    category_id,
                    calories: 140,
                    badge,
                    featured: false,
                    customizableDrink,
                    description,
                    image_url
                });
                toast(`Created menu item "${name}".`);
            }
            saveDb();
            this.closeCrudModal();
            renderAll();
        },
        deleteProduct(id) {
            const p = getProduct(id);
            if (!p || !confirm(`Delete product "${p.name}"?`)) return;
            state.db.products = state.db.products.filter(x => x.id !== id);
            saveDb();
            renderAll();
            toast(`Deleted "${p.name}".`, 'info');
        },

        openCategoryModal(catId = null) {
            state.editingCategory = catId
                ? structuredClone(getCategory(catId))
                : { id: null, name: '', description: '' };
            renderAdminCrudModal('category');
        },
        saveCategoryForm(e) {
            e.preventDefault();
            const f = e.target;
            const name = f.name.value.trim();
            const description = f.description.value.trim();
            if (!name || !description) return toast('Category name and description are required.', 'error');

            if (state.editingCategory?.id) {
                const c = state.db.categories.find(x => x.id === state.editingCategory.id);
                Object.assign(c, { name, description });
                toast(`Category "${name}" updated.`);
            } else {
                state.db.categories.push({ id: nextId(state.db.categories), name, icon: 'coffee', description });
                toast(`Category "${name}" added.`);
            }
            saveDb();
            this.closeCrudModal();
            renderAll();
        },
        deleteCategory(id) {
            const c = getCategory(id);
            if (!confirm(`Delete category "${c.name}" and its products?`)) return;
            state.db.categories = state.db.categories.filter(x => x.id !== id);
            state.db.products = state.db.products.filter(p => p.category_id !== id);
            saveDb();
            renderAll();
            toast(`Category "${c.name}" deleted.`, 'info');
        },

        openCustomerModal(custId = null) {
            state.editingCustomer = custId
                ? structuredClone(getCustomer(custId))
                : { id: null, name: '', email: '', phone: '' };
            renderAdminCrudModal('customer');
        },
        saveCustomerForm(e) {
            e.preventDefault();
            const f = e.target;
            const name = f.name.value.trim();
            const email = f.email.value.trim();
            const phone = f.phone.value.trim();
            if (!name || !email || !phone) return toast('Name, email, and phone are required.', 'error');

            if (state.editingCustomer?.id) {
                const c = state.db.customers.find(x => x.id === state.editingCustomer.id);
                Object.assign(c, { name, email, phone });
                toast(`Customer "${name}" updated.`);
            } else {
                const newId = nextId(state.db.customers);
                state.db.customers.push({ id: newId, name, email, phone });
                state.posTicket.customerId = newId;
                toast(`Customer "${name}" registered.`);
            }
            saveDb();
            this.closeCrudModal();
            renderAll();
        },
        deleteCustomer(id) {
            const c = getCustomer(id);
            if (!confirm(`Delete customer "${c.name}" and their orders?`)) return;
            state.db.customers = state.db.customers.filter(x => x.id !== id);
            state.db.orders = state.db.orders.filter(o => o.customer_id !== id);
            saveDb();
            renderAll();
            toast(`Customer "${c.name}" removed.`, 'info');
        },
        deleteOrder(id) {
            const o = state.db.orders.find(x => x.id === id);
            if (!o || !confirm(`Delete order ${o.order_no}?`)) return;
            state.db.orders = state.db.orders.filter(x => x.id !== id);
            saveDb();
            renderAll();
            toast(`Order ${o.order_no} deleted.`, 'info');
        },
        closeCrudModal() {
            document.getElementById('crudModal').classList.add('hidden');
        }
    };

    function addToCartItem(product, unitPrice, options, qty) {
        const existing = state.cart.find(
            i => i.product_id === product.id && i.options === options && i.unit_price === unitPrice
        );
        if (existing) {
            existing.quantity += qty;
        } else {
            state.cart.push({
                product_id: product.id,
                name: product.name,
                image_url: product.image_url,
                unit_price: Number(unitPrice),
                options,
                quantity: qty
            });
        }
        renderHeaderCounts();
    }

    function renderHeaderCounts() {
        const cartCount = state.cart.reduce((s, i) => s + i.quantity, 0);
        const badge = document.getElementById('navCartCount');
        if (badge) {
            badge.textContent = cartCount;
            badge.classList.toggle('hidden', cartCount === 0);
        }

        const activeKitchenCount = state.db.orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status)).length;
        ['navKitchenCount', 'mobKitchenCount'].forEach(id => {
            const kBadge = document.getElementById(id);
            if (kBadge) {
                kBadge.textContent = activeKitchenCount;
                kBadge.classList.toggle('hidden', activeKitchenCount === 0);
            }
        });

        ['storefront', 'pos', 'kitchen', 'admin'].forEach(v => {
            const btn = document.getElementById('navTab-' + v);
            if (btn) {
                btn.className = state.view === v
                    ? 'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-amber-600 text-white shadow transition'
                    : 'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium text-stone-300 hover:text-white hover:bg-white/10 transition';
            }
            const mobBtn = document.getElementById('mobTab-' + v);
            if (mobBtn) {
                const extraFlex = v === 'kitchen' ? ' flex items-center justify-between' : '';
                mobBtn.className = state.view === v
                    ? `w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-left bg-amber-600 text-white shadow transition${extraFlex}`
                    : `w-full py-2.5 px-3 rounded-xl text-xs font-medium text-left bg-white/5 text-stone-200 hover:bg-white/10 border border-white/10 transition${extraFlex}`;
            }
        });
    }

    function getFilteredStoreProducts() {
        let list = [...state.db.products];
        if (state.storeFilter.category !== 'all') {
            list = list.filter(p => Number(p.category_id) === Number(state.storeFilter.category));
        }
        if (state.storeFilter.search.trim()) {
            const q = state.storeFilter.search.toLowerCase();
            list = list.filter(p =>
                p.name.toLowerCase().includes(q) ||
                (p.description || '').toLowerCase().includes(q) ||
                getCategory(p.category_id).name.toLowerCase().includes(q)
            );
        }
        if (state.storeFilter.sort === 'price-asc') {
            list.sort((a, b) => a.price - b.price);
        } else if (state.storeFilter.sort === 'price-desc') {
            list.sort((a, b) => b.price - a.price);
        } else {
            list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
        }
        return list;
    }

    function renderStoreGridHTML() {
        const items = getFilteredStoreProducts();
        if (!items.length) {
            return `<div class="col-span-full py-16 text-center rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
                <p class="text-lg font-semibold text-stone-700 dark:text-stone-300">No matching drinks or pastries found</p>
                <p class="text-sm text-stone-500 mt-1">Try clearing your search filter or picking another category.</p>
            </div>`;
        }

        return items.map(p => {
            const cat = getCategory(p.category_id);
            const soldOut = p.stock <= 0;
            const lowStockBadge = (p.stock <= 10 && p.stock > 0)
                ? `<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/90 text-stone-950">${p.stock} left</span>`
                : '';
            return `
            <div class="group card-zoom rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-sm hover:shadow-xl transition duration-300 flex flex-col overflow-hidden">
                <button type="button" onclick="EB.openCustomizer(${p.id})" class="relative h-52 w-full overflow-hidden bg-stone-200 dark:bg-stone-800 text-left">
                    <img src="${esc(p.image_url || FALLBACK_IMG)}" alt="${esc(p.name)}" loading="lazy" class="w-full h-full object-cover">
                    <span class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60"></span>
                    ${p.badge ? `<span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-stone-950/80 text-amber-200 backdrop-blur-md">${esc(p.badge)}</span>` : ''}
                    <span class="absolute bottom-3 left-3 text-xs font-medium text-white/90 bg-black/45 px-2.5 py-1 rounded-full backdrop-blur-sm">${esc(cat.name)}</span>
                    ${lowStockBadge}
                </button>
                <div class="p-5 flex-1 flex flex-col">
                    <div class="flex items-start justify-between gap-2 mb-1.5">
                        <h3 class="font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-snug">
                            <button type="button" onclick="EB.openCustomizer(${p.id})" class="text-left hover:text-amber-600 transition">${esc(p.name)}</button>
                        </h3>
                        <span class="font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">${fmtUSD(p.price)}</span>
                    </div>
                    <p class="text-xs sm:text-sm text-stone-500 dark:text-stone-400 line-clamp-2 flex-1 mb-4">${esc(p.description)}</p>
                    <div class="flex items-center gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
                        <button type="button" onclick="EB.openCustomizer(${p.id})" ${soldOut ? 'disabled' : ''}
                                class="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-amber-600 hover:text-amber-600 transition disabled:opacity-40">
                            Customize
                        </button>
                        <button type="button" onclick="EB.quickAdd(${p.id})" ${soldOut ? 'disabled' : ''}
                                class="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold bg-stone-900 dark:bg-amber-600 text-white hover:bg-amber-600 dark:hover:bg-amber-500 transition disabled:opacity-40">
                            ${soldOut ? 'Sold Out' : '+ Add to Cart'}
                        </button>
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    function renderStoreGridOnly() {
        const el = document.getElementById('storeProductGrid');
        if (el) el.innerHTML = renderStoreGridHTML();
    }

    function renderStorefrontView() {
        const catPills = [
            { id: 'all', name: 'All Menu (' + state.db.products.length + ')' },
            ...state.db.categories.map(c => ({
                id: String(c.id),
                name: `${c.name} (${state.db.products.filter(p => p.category_id === c.id).length})`
            }))
        ].map(c => {
            const active = String(state.storeFilter.category) === String(c.id);
            const activeCls = active
                ? 'bg-stone-900 dark:bg-amber-600 text-white shadow'
                : 'bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-amber-500';
            return `<button type="button" onclick="EB.setStoreCategory('${c.id}')" class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${activeCls}">${esc(c.name)}</button>`;
        }).join('');

        return `
        <section class="relative rounded-[2rem] overflow-hidden mb-10 shadow-2xl border border-stone-800/30">
            <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=85"
                 alt="Ember & Brew Espresso Bar"
                 class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-gradient-to-r from-stone-950/95 via-stone-950/80 to-stone-950/40"></div>

            <div class="relative z-10 px-6 py-12 sm:px-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div class="lg:col-span-7 min-w-0 eb-grid-child text-white">
                    <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wide uppercase mb-5">
                        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        Specialty Café Open · Order Ahead &amp; Table Service
                    </div>
                    <h1 class="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-5">
                        Small-Batch Roasting.<br><span class="text-amber-400 italic">Artisanal Hospitality.</span>
                    </h1>
                    <p class="text-stone-300 text-base sm:text-lg max-w-xl mb-8 leading-relaxed">
                        Choose from our complete specialty espresso, ceremonial matcha, and freshly laminated bakery menu — add to your cart and send your order straight to our Cashier &amp; Kitchen bar.
                    </p>
                    <div class="flex flex-wrap gap-3">
                        <a href="#menuExplorer" class="px-6 py-3.5 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow-lg shadow-amber-900/30 transition">
                            Order From Menu &darr;
                        </a>
                        <button type="button" onclick="EB.openLatestOrderTracker()" class="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition">
                            Track Active Order
                        </button>
                        <button type="button" onclick="EB.setView('pos')" class="px-6 py-3.5 rounded-full bg-stone-900/70 hover:bg-stone-900 text-amber-300 font-semibold text-sm border border-amber-500/30 transition">
                            Try Staff POS Mode &rarr;
                        </button>
                    </div>
                </div>

                <div class="lg:col-span-5 min-w-0 eb-grid-child">
                    <div class="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-6 text-white shadow-2xl">
                        <div class="flex items-center justify-between mb-4">
                            <span class="text-xs uppercase tracking-wider text-amber-300 font-bold">House Perks &amp; Promo Codes</span>
                            <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">Live Demo</span>
                        </div>
                        <div class="space-y-3 text-sm">
                            <div class="p-3 rounded-2xl bg-black/30 flex items-center justify-between">
                                <div>
                                    <div class="font-bold text-amber-200">EMBER10</div>
                                    <div class="text-xs text-stone-300">10% off your entire cart at checkout</div>
                                </div>
                                <span class="text-xs font-mono px-2.5 py-1 rounded-lg bg-white/10">10% OFF</span>
                            </div>
                            <div class="p-3 rounded-2xl bg-black/30 flex items-center justify-between">
                                <div>
                                    <div class="font-bold text-amber-200">BREW15</div>
                                    <div class="text-xs text-stone-300">15% Specialty Roaster Club reward</div>
                                </div>
                                <span class="text-xs font-mono px-2.5 py-1 rounded-lg bg-white/10">15% OFF</span>
                            </div>
                        </div>
                        <div class="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-white/15 text-center">
                            <div>
                                <div class="text-xl font-bold">${state.db.products.length}</div>
                                <div class="text-[11px] text-stone-300">Menu Items</div>
                            </div>
                            <div>
                                <div class="text-xl font-bold">100%</div>
                                <div class="text-[11px] text-stone-300">Arabica</div>
                            </div>
                            <div>
                                <div class="text-xl font-bold">~6 min</div>
                                <div class="text-[11px] text-stone-300">Prep Time</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section class="grid md:grid-cols-3 gap-4 mb-10">
            <div class="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 flex items-start gap-4">
                <div class="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold text-lg shrink-0">01</div>
                <div>
                    <h3 class="font-bold text-stone-900 dark:text-stone-100">Small-Batch Roasted Beans</h3>
                    <p class="text-xs text-stone-500 dark:text-stone-400 mt-1">Specialty lots roasted weekly in micro-batches for balanced sweetness and clarity.</p>
                </div>
            </div>
            <div class="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 flex items-start gap-4">
                <div class="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0">02</div>
                <div>
                    <h3 class="font-bold text-stone-900 dark:text-stone-100">Custom Milk &amp; Sweetness</h3>
                    <p class="text-xs text-stone-500 dark:text-stone-400 mt-1">Tailor every cup with barista oat, almond, size upgrades, and exact sweetness levels.</p>
                </div>
            </div>
            <div class="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 flex items-start gap-4">
                <div class="w-11 h-11 rounded-2xl bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 flex items-center justify-center font-bold text-lg shrink-0">03</div>
                <div>
                    <h3 class="font-bold text-stone-900 dark:text-stone-100">Cashier &rarr; Kitchen Pipeline</h3>
                    <p class="text-xs text-stone-500 dark:text-stone-400 mt-1">Every online or POS order flows from Cashier Queue to Kitchen Prep &amp; Admin Analytics.</p>
                </div>
            </div>
        </section>

        <section id="menuExplorer" class="scroll-mt-24">
            <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Handcrafted Daily</span>
                    <h2 class="font-serif-display text-3xl font-bold text-stone-900 dark:text-stone-100">Full Café Menu</h2>
                </div>
                <div class="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
                    <input type="search"
                           aria-label="Search menu items"
                           placeholder="Search espresso, matcha, croissant..."
                           value="${esc(state.storeFilter.search)}"
                           oninput="EB.setStoreSearch(this.value)"
                           class="px-4 py-2.5 rounded-2xl text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-amber-500 w-full sm:w-64">
                    <select aria-label="Sort menu items"
                            onchange="EB.setStoreSort(this.value)"
                            class="px-4 py-2.5 rounded-2xl text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-amber-500">
                        <option value="featured" ${state.storeFilter.sort === 'featured' ? 'selected' : ''}>Sort: Featured</option>
                        <option value="price-asc" ${state.storeFilter.sort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                        <option value="price-desc" ${state.storeFilter.sort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
                    </select>
                </div>
            </div>

            <div class="flex items-center gap-2 overflow-x-auto max-w-full pb-3 mb-6">
                ${catPills}
            </div>

            <div id="storeProductGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                ${renderStoreGridHTML()}
            </div>
        </section>`;
    }

    function renderPosGridHTML() {
        let items = [...state.db.products];
        if (state.posFilter.category !== 'all') {
            items = items.filter(p => Number(p.category_id) === Number(state.posFilter.category));
        }
        if (state.posFilter.search.trim()) {
            const q = state.posFilter.search.toLowerCase();
            items = items.filter(p => p.name.toLowerCase().includes(q));
        }

        return items.map(p => `
            <button type="button" onclick="EB.posAddItem(${p.id})" ${p.stock <= 0 ? 'disabled' : ''}
                class="text-left group rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 hover:border-amber-500 hover:shadow-md transition flex flex-col disabled:opacity-40">
                <div class="relative h-28 w-full rounded-xl overflow-hidden mb-2.5 bg-stone-100 dark:bg-stone-800">
                    <img src="${esc(p.image_url || FALLBACK_IMG)}" alt="${esc(p.name)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
                    <span class="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-black/70 text-white">${p.stock} stk</span>
                </div>
                <div class="font-semibold text-xs sm:text-sm text-stone-900 dark:text-stone-100 line-clamp-1">${esc(p.name)}</div>
                <div class="text-xs font-bold text-amber-600 dark:text-amber-400 mt-1">${fmtUSD(p.price)}</div>
            </button>
        `).join('');
    }

    function renderPosGridOnly() {
        const g = document.getElementById('posProductGrid');
        if (g) g.innerHTML = renderPosGridHTML();
    }

    function renderPosTicketHTML() {
        const subtotal = state.posTicket.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
        const discount = state.posTicket.staffDiscount ? Number((subtotal * 0.1).toFixed(2)) : 0;
        const taxable = Math.max(0, subtotal - discount);
        const tax = taxable * 0.08;
        const grand = taxable + tax;
        const tendered = Number.parseFloat(state.posTicket.cashTendered || 0);
        const changeDue = tendered > grand ? tendered - grand : 0;

        return `
            <div class="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                <div>
                    <h3 class="font-bold text-lg text-stone-900 dark:text-stone-100">Register Ticket</h3>
                    <p class="text-xs text-stone-500">Next ID: ${nextOrderNo()}</p>
                </div>
                <button type="button" onclick="EB.posClearTicket()" class="text-xs font-semibold text-red-600 hover:underline">Clear</button>
            </div>

            <div class="space-y-2.5 my-3">
                <div class="flex gap-2">
                    <select aria-label="Select customer" onchange="EB.posSetField('customerId', this.value)"
                            class="flex-1 px-3 py-2 rounded-xl text-xs sm:text-sm bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        ${state.db.customers.map(c => `<option value="${c.id}" ${Number(state.posTicket.customerId) === Number(c.id) ? 'selected' : ''}>${esc(c.name)} (${esc(c.phone)})</option>`).join('')}
                    </select>
                    <button type="button" onclick="EB.openCustomerModal()" class="px-3 py-2 rounded-xl text-xs font-semibold bg-amber-600 text-white hover:bg-amber-500">+ Guest</button>
                </div>

                <div class="grid grid-cols-2 gap-2">
                    ${['Dine-In', 'Takeaway'].map(t => {
                        const cls = state.posTicket.type === t
                            ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent'
                            : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300';
                        return `<button type="button" onclick="EB.posSetField('type', '${t}')" class="py-2 rounded-xl text-xs font-semibold border transition ${cls}">${t}</button>`;
                    }).join('')}
                </div>
            </div>

            <div class="flex-1 overflow-y-auto max-h-64 space-y-2 py-2 border-y border-stone-100 dark:border-stone-800">
                ${state.posTicket.items.length ? state.posTicket.items.map((item, idx) => {
                    const p = getProduct(item.product_id) || { name: 'Item' };
                    return `
                    <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-stone-50 dark:bg-stone-800/60">
                        <div class="min-w-0 flex-1">
                            <div class="text-xs font-semibold truncate">${esc(p.name)}</div>
                            <div class="text-[11px] text-stone-500">${fmtUSD(item.unit_price)} each</div>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <button type="button" onclick="EB.posStepQty(${idx}, -1)" class="w-6 h-6 rounded-lg bg-stone-200 dark:bg-stone-700 text-xs font-bold">-</button>
                            <span class="w-5 text-center text-xs font-bold">${item.quantity}</span>
                            <button type="button" onclick="EB.posStepQty(${idx}, 1)" class="w-6 h-6 rounded-lg bg-stone-200 dark:bg-stone-700 text-xs font-bold">+</button>
                        </div>
                        <div class="text-xs font-bold w-16 text-right">${fmtUSD(item.unit_price * item.quantity)}</div>
                    </div>`;
                }).join('') : `<div class="py-10 text-center text-xs text-stone-400">Tap any product tile on the left to build an order.</div>`}
            </div>

            <div class="pt-3 space-y-2 text-xs">
                <label class="flex items-center justify-between cursor-pointer">
                    <span class="text-stone-600 dark:text-stone-300 font-medium">Apply 10% Staff / Member Discount</span>
                    <input type="checkbox" ${state.posTicket.staffDiscount ? 'checked' : ''} onchange="EB.posSetField('staffDiscount', this.checked)" class="rounded accent-amber-600">
                </label>
                <div class="flex justify-between text-stone-500"><span>Subtotal</span><span>${fmtUSD(subtotal)}</span></div>
                ${discount > 0 ? `<div class="flex justify-between text-emerald-600"><span>Discount (10%)</span><span>- ${fmtUSD(discount)}</span></div>` : ''}
                <div class="flex justify-between text-stone-500"><span>Tax (8%)</span><span>${fmtUSD(tax)}</span></div>
                <div class="flex justify-between text-base font-bold text-stone-900 dark:text-white pt-1 border-t border-stone-200 dark:border-stone-800">
                    <span>Total Charge (USD)</span><span class="text-amber-600 dark:text-amber-400">${fmtUSD(grand)}</span>
                </div>

                <div class="grid grid-cols-3 gap-1.5 pt-2">
                    ${['Card', 'Apple Pay', 'Cash'].map(pm => {
                        const cls = state.posTicket.payment === pm
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300';
                        return `<button type="button" onclick="EB.posSetField('payment', '${pm}')" class="py-2 rounded-xl text-[11px] font-semibold border ${cls}">${pm}</button>`;
                    }).join('')}
                </div>

                ${state.posTicket.payment === 'Cash' ? `
                <div class="flex items-center justify-between gap-2 pt-1">
                    <input type="number" step="0.50" aria-label="Cash tendered in USD" placeholder="Cash tendered ($)" value="${esc(state.posTicket.cashTendered)}"
                           oninput="EB.posSetField('cashTendered', this.value)"
                           class="w-1/2 px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs">
                    <span class="text-xs font-semibold text-emerald-600">Change: ${fmtUSD(changeDue)}</span>
                </div>` : ''}

                <button type="button" onclick="EB.posChargeOrder()"
                    class="w-full mt-2 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/20 transition">
                    Charge ${fmtUSD(grand)} &amp; Send to Kitchen
                </button>
            </div>
        `;
    }

    function renderPosTicketOnly() {
        const t = document.getElementById('posTicketPanel');
        if (t) t.innerHTML = renderPosTicketHTML();
    }

    function renderPosView() {
        const tabs = [
            { id: 'all', name: 'All Items' },
            ...state.db.categories.map(c => ({ id: String(c.id), name: c.name }))
        ].map(c => {
            const cls = String(state.posFilter.category) === String(c.id)
                ? 'bg-stone-900 dark:bg-amber-600 text-white'
                : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300';
            return `<button type="button" onclick="EB.setPosCategory('${c.id}')" class="px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${cls}">${esc(c.name)}</button>`;
        }).join('');

        return `
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Counter Register</span>
                <h2 class="font-serif-display text-2xl sm:text-3xl font-bold">Cashier POS Terminal</h2>
            </div>
            <input type="search" aria-label="Quick filter POS items" placeholder="Quick filter item..." value="${esc(state.posFilter.search)}"
                   oninput="EB.setPosSearch(this.value)"
                   class="px-4 py-2 rounded-2xl text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 w-full sm:w-64">
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div class="lg:col-span-8 min-w-0 eb-grid-child">
                <div class="flex gap-2 overflow-x-auto max-w-full pb-3 mb-3">${tabs}</div>
                <div id="posProductGrid" class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
                    ${renderPosGridHTML()}
                </div>
            </div>
            <div id="posTicketPanel" class="lg:col-span-4 min-w-0 eb-grid-child rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 shadow-lg lg:sticky lg:top-24 flex flex-col">
                ${renderPosTicketHTML()}
            </div>
        </div>`;
    }

    function renderKitchenView() {
        const columns = [
            { status: 'Pending',   title: '1. Cashier Queue',     badgeClass: 'bg-amber-500/20 text-amber-600 dark:text-amber-400', btnLabel: 'Send to Kitchen →' },
            { status: 'Preparing', title: '2. Kitchen Preparing', badgeClass: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',   btnLabel: 'Mark Ready →' },
            { status: 'Ready',     title: '3. Ready for Pickup',  badgeClass: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400', btnLabel: 'Complete Order ✓' },
            { status: 'Completed', title: '4. Completed',         badgeClass: 'bg-stone-500/20 text-stone-600 dark:text-stone-400', btnLabel: null }
        ];

        return `
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Real-Time Order Pipeline</span>
                <h2 class="font-serif-display text-2xl sm:text-3xl font-bold">Cashier &amp; Kitchen Preparation Board</h2>
            </div>
            <button type="button" onclick="EB.setView('pos')" class="px-4 py-2 rounded-full text-xs font-semibold bg-amber-600 text-white hover:bg-amber-500">+ New Counter Ticket</button>
        </div>

        <div class="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
            ${columns.map(col => {
                const orders = state.db.orders.filter(o => o.status === col.status);
                return `
                <div class="rounded-3xl bg-stone-100/90 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800 p-4 flex flex-col min-h-[420px]">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="font-bold text-sm uppercase tracking-wider">${col.title}</h3>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${col.badgeClass}">${orders.length}</span>
                    </div>
                    <div class="space-y-3 flex-1">
                        ${orders.length ? orders.map(o => {
                            const cust = getCustomer(o.customer_id);
                            const totals = calcOrderTotals(o);
                            return `
                            <div class="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 p-4 shadow-sm">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="font-bold text-sm text-amber-700 dark:text-amber-400">${esc(o.order_no)}</span>
                                    <span class="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 font-semibold">${esc(o.type || 'Dine-In')}</span>
                                </div>
                                <div class="text-xs font-semibold text-stone-700 dark:text-stone-200 mb-2">${esc(cust.name)}</div>
                                <ul class="space-y-1.5 text-xs border-y border-stone-100 dark:border-stone-800 py-2 my-2">
                                    ${(o.items || []).map(it => {
                                        const prod = getProduct(it.product_id) || { name: 'Menu Item' };
                                        return `<li>
                                            <span class="font-bold">${it.quantity}×</span> ${esc(prod.name)}
                                            ${it.options ? `<div class="text-[11px] text-stone-400 pl-4">${esc(it.options)}</div>` : ''}
                                        </li>`;
                                    }).join('')}
                                </ul>
                                <div class="flex items-center justify-between text-xs pt-1">
                                    <button type="button" onclick="EB.openReceipt(${o.id})" class="text-stone-500 hover:text-amber-600 font-semibold underline">Receipt (${fmtUSD(totals.grand)})</button>
                                    ${col.btnLabel ? `<button type="button" onclick="EB.advanceOrderStatus(${o.id})" class="px-3 py-1.5 rounded-xl bg-stone-900 dark:bg-amber-600 text-white font-semibold text-[11px] hover:bg-amber-600 transition">${col.btnLabel}</button>` : ''}
                                </div>
                            </div>`;
                        }).join('') : `<div class="py-12 text-center text-xs text-stone-400">No tickets in ${col.status}</div>`}
                    </div>
                </div>`;
            }).join('')}
        </div>`;
    }

    function renderAdminTabContent() {
        if (state.adminTab === 'products') {
            return `
                <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h3 class="font-bold text-lg">Menu Catalog (${state.db.products.length} items)</h3>
                    <button type="button" onclick="EB.openProductModal()" class="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">+ Add Menu Item</button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="text-xs uppercase text-stone-500 border-b border-stone-200 dark:border-stone-800">
                            <tr>
                                <th scope="col" class="py-3 pr-3">Product</th>
                                <th scope="col" class="py-3 px-3">Category</th>
                                <th scope="col" class="py-3 px-3 text-right">Price (USD)</th>
                                <th scope="col" class="py-3 px-3 text-center">Stock</th>
                                <th scope="col" class="py-3 pl-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                            ${state.db.products.map(p => {
                                const stockCls = p.stock <= 15
                                    ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400';
                                return `
                                <tr>
                                    <td class="py-3 pr-3">
                                        <div class="flex items-center gap-3">
                                            <img src="${esc(p.image_url || FALLBACK_IMG)}" alt="${esc(p.name)}" class="w-12 h-12 rounded-xl object-cover shrink-0">
                                            <div>
                                                <div class="font-semibold">${esc(p.name)}</div>
                                                ${p.badge ? `<span class="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-medium">${esc(p.badge)}</span>` : ''}
                                            </div>
                                        </div>
                                    </td>
                                    <td class="py-3 px-3 text-xs">${esc(getCategory(p.category_id).name)}</td>
                                    <td class="py-3 px-3 text-right font-semibold">${fmtUSD(p.price)}</td>
                                    <td class="py-3 px-3">
                                        <div class="flex items-center justify-center gap-1.5">
                                            <button type="button" onclick="EB.adjustStock(${p.id}, -5)" class="w-6 h-6 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-bold">-5</button>
                                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${stockCls}">${p.stock}</span>
                                            <button type="button" onclick="EB.adjustStock(${p.id}, 5)" class="w-6 h-6 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-bold">+5</button>
                                        </div>
                                    </td>
                                    <td class="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                                        <button type="button" onclick="EB.openProductModal(${p.id})" class="px-3 py-1 rounded-full text-xs font-semibold border border-stone-300 dark:border-stone-700 hover:border-amber-500">Edit</button>
                                        <button type="button" onclick="EB.deleteProduct(${p.id})" class="px-3 py-1 rounded-full text-xs font-semibold border border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">Delete</button>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>`;
        }

        if (state.adminTab === 'categories') {
            return `
                <div class="flex items-center justify-between mb-4">
                    <h3 class="font-bold text-lg">Categories (${state.db.categories.length})</h3>
                    <button type="button" onclick="EB.openCategoryModal()" class="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">+ Add Category</button>
                </div>
                <div class="grid sm:grid-cols-2 gap-4">
                    ${state.db.categories.map(c => {
                        const count = state.db.products.filter(p => p.category_id === c.id).length;
                        return `
                        <div class="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 flex items-start justify-between gap-3">
                            <div>
                                <div class="font-bold text-base">${esc(c.name)} <span class="text-xs font-normal text-stone-400">(${count} items)</span></div>
                                <p class="text-xs text-stone-500 mt-1">${esc(c.description)}</p>
                            </div>
                            <div class="flex gap-1.5 shrink-0">
                                <button type="button" onclick="EB.openCategoryModal(${c.id})" class="px-3 py-1 rounded-full text-xs border border-stone-300 dark:border-stone-700">Edit</button>
                                <button type="button" onclick="EB.deleteCategory(${c.id})" class="px-3 py-1 rounded-full text-xs border border-red-300 text-red-600">Delete</button>
                            </div>
                        </div>`;
                    }).join('')}
                </div>`;
        }

        if (state.adminTab === 'customers') {
            return `
                <div class="flex items-center justify-between mb-4">
                    <h3 class="font-bold text-lg">Registered Customers (${state.db.customers.length})</h3>
                    <button type="button" onclick="EB.openCustomerModal()" class="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">+ Add Customer</button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="text-xs uppercase text-stone-500 border-b border-stone-200 dark:border-stone-800">
                            <tr>
                                <th scope="col" class="py-3">Customer</th>
                                <th scope="col" class="py-3">Email &amp; Phone</th>
                                <th scope="col" class="py-3 text-center">Orders</th>
                                <th scope="col" class="py-3 text-right">Lifetime Spend</th>
                                <th scope="col" class="py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                            ${state.db.customers.map(c => {
                                const custOrders = state.db.orders.filter(o => Number(o.customer_id) === Number(c.id) && o.status !== 'Cancelled');
                                const spend = custOrders.reduce((s, o) => s + calcOrderTotals(o).grand, 0);
                                return `
                                <tr>
                                    <td class="py-3 font-semibold">${esc(c.name)}</td>
                                    <td class="py-3 text-xs text-stone-500">${esc(c.email)}<br>${esc(c.phone)}</td>
                                    <td class="py-3 text-center"><span class="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold">${custOrders.length}</span></td>
                                    <td class="py-3 text-right font-semibold">${fmtUSD(spend)}</td>
                                    <td class="py-3 text-right space-x-1.5">
                                        <button type="button" onclick="EB.openCustomerModal(${c.id})" class="px-3 py-1 rounded-full text-xs border border-stone-300 dark:border-stone-700">Edit</button>
                                        <button type="button" onclick="EB.deleteCustomer(${c.id})" class="px-3 py-1 rounded-full text-xs border border-red-300 text-red-600">Delete</button>
                                    </td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>`;
        }

        return `
            <div class="flex items-center justify-between mb-4">
                <h3 class="font-bold text-lg">All Orders Ledger (${state.db.orders.length})</h3>
                <button type="button" onclick="EB.setView('pos')" class="px-4 py-2 rounded-full bg-amber-600 text-white text-xs font-semibold">+ Create POS Order</button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="text-xs uppercase text-stone-500 border-b border-stone-200 dark:border-stone-800">
                        <tr>
                            <th scope="col" class="py-3">Order No</th>
                            <th scope="col" class="py-3">Date</th>
                            <th scope="col" class="py-3">Customer</th>
                            <th scope="col" class="py-3">Status</th>
                            <th scope="col" class="py-3 text-right">Total (USD)</th>
                            <th scope="col" class="py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                        ${state.db.orders.map(o => {
                            const totals = calcOrderTotals(o);
                            return `
                            <tr>
                                <td class="py-3 font-bold text-amber-700 dark:text-amber-400">${esc(o.order_no)}</td>
                                <td class="py-3 text-xs">${esc(o.order_date)}</td>
                                <td class="py-3 font-medium">${esc(getCustomer(o.customer_id).name)}</td>
                                <td class="py-3">
                                    <select aria-label="Order status for ${esc(o.order_no)}" onchange="EB.setOrderStatus(${o.id}, this.value)"
                                            class="px-2.5 py-1 rounded-xl text-xs font-semibold bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                                        ${['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'].map(st => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                                    </select>
                                </td>
                                <td class="py-3 text-right font-bold">${fmtUSD(totals.grand)}</td>
                                <td class="py-3 text-right space-x-1.5">
                                    <button type="button" onclick="EB.openReceipt(${o.id})" class="px-3 py-1 rounded-full text-xs border border-stone-300 dark:border-stone-700">Receipt</button>
                                    <button type="button" onclick="EB.deleteOrder(${o.id})" class="px-3 py-1 rounded-full text-xs border border-red-300 text-red-600">Delete</button>
                                </td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>`;
    }

    function renderAdminView() {
        const activeOrders = state.db.orders.filter(o => o.status !== 'Cancelled');
        const grossRevenue = activeOrders.reduce((s, o) => s + calcOrderTotals(o).grand, 0);
        const avgTicket = activeOrders.length ? grossRevenue / activeOrders.length : 0;
        const lowStock = state.db.products.filter(p => p.stock <= 15);

        return `
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Executive Overview &amp; Catalog CRUD</span>
                <h2 class="font-serif-display text-2xl sm:text-3xl font-bold">Admin Studio &amp; Analytics</h2>
            </div>
            <button type="button" onclick="EB.resetDemo()" class="px-4 py-2 rounded-full text-xs font-semibold border border-stone-300 dark:border-stone-700 hover:border-amber-500">
                ↺ Reset Demo Dataset
            </button>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div class="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-xs uppercase font-semibold text-stone-400">Gross Revenue</div>
                <div class="text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">${fmtUSD(grossRevenue)}</div>
                <div class="text-xs text-stone-500 mt-1">USD · Including 8% tax · Excl. cancelled</div>
            </div>
            <div class="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-xs uppercase font-semibold text-stone-400">Total Orders</div>
                <div class="text-2xl sm:text-3xl font-bold mt-1">${state.db.orders.length}</div>
                <div class="text-xs text-emerald-600 mt-1">${activeOrders.length} active / completed</div>
            </div>
            <div class="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-xs uppercase font-semibold text-stone-400">Average Order Value</div>
                <div class="text-2xl sm:text-3xl font-bold mt-1">${fmtUSD(avgTicket)}</div>
                <div class="text-xs text-stone-500 mt-1">Across ${state.db.customers.length} customers</div>
            </div>
            <div class="p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-xs uppercase font-semibold text-stone-400">Inventory Watch</div>
                <div class="text-2xl sm:text-3xl font-bold ${lowStock.length ? 'text-red-500' : 'text-emerald-500'} mt-1">${lowStock.length} Low Stock</div>
                <div class="text-xs text-stone-500 mt-1">${state.db.products.length} total SKUs in catalog</div>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
            <div class="lg:col-span-5 min-w-0 eb-grid-child p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <h3 class="font-bold text-sm mb-3">Sales Revenue by Category</h3>
                <div class="h-60 flex items-center justify-center">
                    <canvas id="categoryRevenueChart"></canvas>
                </div>
            </div>
            <div class="lg:col-span-7 min-w-0 eb-grid-child p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <h3 class="font-bold text-sm mb-3">Top-Selling Menu Items (Units Sold)</h3>
                <div class="h-60">
                    <canvas id="topProductsChart"></canvas>
                </div>
            </div>
        </div>

        <div class="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-6 min-w-0 max-w-full overflow-hidden">
            <div class="flex gap-2 overflow-x-auto max-w-full pb-4 mb-4 border-b border-stone-200 dark:border-stone-800">
                ${[
                    { id: 'products', label: `Products (${state.db.products.length})` },
                    { id: 'orders', label: `Orders (${state.db.orders.length})` },
                    { id: 'categories', label: `Categories (${state.db.categories.length})` },
                    { id: 'customers', label: `Customers (${state.db.customers.length})` }
                ].map(t => {
                    const cls = state.adminTab === t.id
                        ? 'bg-stone-900 dark:bg-amber-600 text-white'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300';
                    return `<button type="button" onclick="EB.setAdminTab('${t.id}')" class="px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${cls}">${t.label}</button>`;
                }).join('')}
            </div>
            ${renderAdminTabContent()}
        </div>`;
    }

    function renderCharts() {
        if (typeof Chart === 'undefined') return;
        const catCanvas = document.getElementById('categoryRevenueChart');
        const topCanvas = document.getElementById('topProductsChart');
        if (!catCanvas || !topCanvas) return;

        if (categoryChartInstance) categoryChartInstance.destroy();
        if (topItemsChartInstance) topItemsChartInstance.destroy();

        const textColor = state.dark ? '#d6d3d1' : '#44403c';
        const catTotals = {};
        const prodUnits = {};

        state.db.categories.forEach(c => { catTotals[c.name] = 0; });
        state.db.products.forEach(p => { prodUnits[p.name] = 0; });

        state.db.orders.filter(o => o.status !== 'Cancelled').forEach(o => {
            (o.items || []).forEach(it => {
                const prod = getProduct(it.product_id);
                if (!prod) return;
                const cat = getCategory(prod.category_id);
                const price = it.unit_price === undefined ? Number(prod.price) : Number(it.unit_price);
                catTotals[cat.name] = (catTotals[cat.name] || 0) + price * Number(it.quantity);
                prodUnits[prod.name] = (prodUnits[prod.name] || 0) + Number(it.quantity);
            });
        });

        categoryChartInstance = new Chart(catCanvas, {
            type: 'doughnut',
            data: {
                labels: Object.keys(catTotals),
                datasets: [{
                    data: Object.values(catTotals).map(v => Number(v.toFixed(2))),
                    backgroundColor: ['#c86d3b', '#3b82f6', '#10b981', '#eab308', '#a855f7'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12 } }
                }
            }
        });

        const sortedTop = Object.entries(prodUnits)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6);

        topItemsChartInstance = new Chart(topCanvas, {
            type: 'bar',
            data: {
                labels: sortedTop.map(x => x[0]),
                datasets: [{
                    label: 'Units Ordered',
                    data: sortedTop.map(x => x[1]),
                    backgroundColor: '#c86d3b',
                    borderRadius: 8
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { ticks: { color: textColor, precision: 0 }, grid: { color: state.dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' } },
                    y: { ticks: { color: textColor }, grid: { display: false } }
                }
            }
        });
    }

    function renderCustomizerModal() {
        const c = state.customizer;
        const p = c.product;
        if (!p) return;

        let unit = Number(p.price);
        if (p.customizableDrink) {
            if (c.size === 'Large') unit += 1;
            if (c.milk === 'Oat Milk' || c.milk === 'Almond Milk') unit += 0.75;
        }
        const total = unit * c.qty;

        document.getElementById('customizerModalBody').innerHTML = `
            <div class="relative h-52 bg-stone-200 dark:bg-stone-800">
                <img src="${esc(p.image_url || FALLBACK_IMG)}" alt="${esc(p.name)}" class="w-full h-full object-cover">
                <button type="button" aria-label="Close customizer" onclick="EB.closeCustomizer()" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white font-bold">✕</button>
            </div>
            <div class="p-6 space-y-4">
                <div class="flex items-start justify-between gap-3">
                    <div>
                        <span class="text-xs font-semibold text-amber-600">${esc(getCategory(p.category_id).name)}</span>
                        <h3 class="font-serif-display text-2xl font-bold">${esc(p.name)}</h3>
                    </div>
                    <span class="text-lg font-bold text-amber-600">${fmtUSD(unit)}</span>
                </div>
                <p class="text-xs sm:text-sm text-stone-500 dark:text-stone-400">${esc(p.description)}</p>

                ${p.customizableDrink ? `
                <div>
                    <div class="block text-xs font-bold uppercase text-stone-500 mb-2">Cup Size</div>
                    <div class="grid grid-cols-2 gap-2">
                        ${[
                            { v: 'Regular', l: 'Regular (12oz)' },
                            { v: 'Large', l: 'Large 16oz (+$1.00)' }
                        ].map(o => {
                            const cls = c.size === o.v ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent' : 'border-stone-200 dark:border-stone-700';
                            return `<button type="button" onclick="EB.updateCustomizerField('size', '${o.v}')" class="py-2.5 px-3 rounded-xl text-xs font-semibold border ${cls}">${o.l}</button>`;
                        }).join('')}
                    </div>
                </div>
                <div>
                    <div class="block text-xs font-bold uppercase text-stone-500 mb-2">Milk Choice</div>
                    <div class="grid grid-cols-2 gap-2">
                        ${['Whole Milk', 'Oat Milk', 'Almond Milk', 'Skim Milk'].map(m => {
                            const cls = c.milk === m ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent' : 'border-stone-200 dark:border-stone-700';
                            const extra = (m === 'Oat Milk' || m === 'Almond Milk') ? ' (+$0.75)' : '';
                            return `<button type="button" onclick="EB.updateCustomizerField('milk', '${m}')" class="py-2 px-3 rounded-xl text-xs font-semibold border ${cls}">${m}${extra}</button>`;
                        }).join('')}
                    </div>
                </div>
                <div>
                    <div class="block text-xs font-bold uppercase text-stone-500 mb-2">Sweetness Level</div>
                    <div class="grid grid-cols-3 gap-2">
                        ${['100% Regular', '70% Less Sweet', '0% Unsweetened'].map(s => {
                            const cls = c.sweetness === s ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent' : 'border-stone-200 dark:border-stone-700';
                            return `<button type="button" onclick="EB.updateCustomizerField('sweetness', '${s}')" class="py-2 px-2 rounded-xl text-[11px] font-semibold border ${cls}">${s}</button>`;
                        }).join('')}
                    </div>
                </div>` : `
                <div>
                    <div class="block text-xs font-bold uppercase text-stone-500 mb-2">Preparation</div>
                    <div class="grid grid-cols-2 gap-2">
                        ${['Warmed', 'Room Temp'].map(s => {
                            const cls = c.size === s ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent' : 'border-stone-200 dark:border-stone-700';
                            return `<button type="button" onclick="EB.updateCustomizerField('size', '${s}')" class="py-2.5 rounded-xl text-xs font-semibold border ${cls}">${s}</button>`;
                        }).join('')}
                    </div>
                </div>`}

                <div>
                    <input type="text" aria-label="Optional barista note" placeholder="Optional barista note (e.g. extra hot, cinnamon dust)..."
                           value="${esc(c.note)}" oninput="EB.updateCustomizerField('note', this.value)"
                           class="w-full px-3.5 py-2.5 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                </div>

                <div class="flex items-center justify-between gap-3 pt-2">
                    <div class="flex items-center gap-2 border border-stone-200 dark:border-stone-700 rounded-xl px-2 py-1.5">
                        <button type="button" onclick="EB.stepCustomizerQty(-1)" class="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-800 font-bold">-</button>
                        <span class="w-6 text-center font-bold text-sm">${c.qty}</span>
                        <button type="button" onclick="EB.stepCustomizerQty(1)" class="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-800 font-bold">+</button>
                    </div>
                    <button type="button" onclick="EB.confirmCustomizerAdd()" class="flex-1 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-lg transition">
                        Add to Cart · ${fmtUSD(total)}
                    </button>
                </div>
            </div>`;
    }

    function renderCartDrawer() {
        const subtotal = state.cart.reduce((s, i) => s + i.unit_price * i.quantity, 0);
        const discount = computePromoDiscount(subtotal, state.cartMeta.appliedPromo);
        const taxable = Math.max(0, subtotal - discount);
        const tax = taxable * 0.08;
        const grand = taxable + tax;

        document.getElementById('cartDrawerBody').innerHTML = `
            <div class="flex items-center justify-between p-5 border-b border-stone-200 dark:border-stone-800">
                <div>
                    <h3 class="font-serif-display text-xl font-bold">Your Order Cart</h3>
                    <p class="text-xs text-stone-500">${state.cart.reduce((s, i) => s + i.quantity, 0)} item(s) selected</p>
                </div>
                <button type="button" aria-label="Close cart" onclick="EB.toggleCart(false)" class="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 font-bold">✕</button>
            </div>

            <div class="flex-1 overflow-y-auto p-5 space-y-4">
                ${state.cart.length ? state.cart.map((item, idx) => `
                    <div class="flex gap-3 p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/60 dark:border-stone-800">
                        <img src="${esc(item.image_url || FALLBACK_IMG)}" alt="${esc(item.name)}" class="w-14 h-14 rounded-xl object-cover shrink-0">
                        <div class="flex-1 min-w-0">
                            <div class="font-bold text-sm truncate">${esc(item.name)}</div>
                            <div class="text-[11px] text-stone-500 mb-2">${esc(item.options)}</div>
                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-1.5">
                                    <button type="button" onclick="EB.stepCartItem(${idx}, -1)" class="w-6 h-6 rounded-lg bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 text-xs font-bold">-</button>
                                    <span class="text-xs font-bold w-5 text-center">${item.quantity}</span>
                                    <button type="button" onclick="EB.stepCartItem(${idx}, 1)" class="w-6 h-6 rounded-lg bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 text-xs font-bold">+</button>
                                </div>
                                <span class="font-bold text-xs text-amber-600 dark:text-amber-400">${fmtUSD(item.unit_price * item.quantity)}</span>
                            </div>
                        </div>
                    </div>
                `).join('') : `<div class="py-16 text-center text-sm text-stone-400">Your cart is empty. Add specialty coffee or pastries from the menu!</div>`}

                ${state.cart.length ? `
                <div class="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
                    <div class="flex gap-2">
                        <input id="promoInput" aria-label="Promo code" type="text" placeholder="Promo code (EMBER10 / BREW15)" value="${esc(state.cartMeta.promoCode)}"
                               class="flex-1 px-3 py-2 rounded-xl text-xs uppercase bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        <button type="button" onclick="EB.applyPromo()" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-900 dark:bg-stone-700 text-white">Apply</button>
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        ${['Dine-In', 'Takeaway'].map(t => {
                            const cls = state.cartMeta.type === t ? 'bg-amber-600 text-white border-amber-600' : 'border-stone-200 dark:border-stone-700';
                            return `<button type="button" onclick="EB.setCartMeta('type', '${t}')" class="py-2 rounded-xl text-xs font-semibold border ${cls}">${t}</button>`;
                        }).join('')}
                    </div>

                    <div>
                        <div class="flex items-center justify-between text-xs font-semibold mb-1.5">
                            <span>Customer Profile</span>
                            <button type="button" onclick="EB.setCartMeta('customerMode', '${state.cartMeta.customerMode === 'existing' ? 'new' : 'existing'}')" class="text-amber-600 underline">
                                ${state.cartMeta.customerMode === 'existing' ? '+ Enter New Guest' : 'Choose Existing'}
                            </button>
                        </div>
                        ${state.cartMeta.customerMode === 'existing' ? `
                            <select aria-label="Select customer profile" onchange="EB.setCartMeta('customerId', this.value)"
                                    class="w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                                ${state.db.customers.map(c => `<option value="${c.id}" ${Number(state.cartMeta.customerId) === Number(c.id) ? 'selected' : ''}>${esc(c.name)} (${esc(c.email)})</option>`).join('')}
                            </select>
                        ` : `
                            <div class="space-y-2">
                                <input id="guestNameInput" aria-label="Guest full name" type="text" placeholder="Your Full Name" class="w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                                <input id="guestEmailInput" aria-label="Guest email address" type="email" placeholder="Email Address" class="w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                                <input id="guestPhoneInput" aria-label="Guest phone number" type="text" placeholder="Phone Number" class="w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                            </div>
                        `}
                    </div>
                </div>` : ''}
            </div>

            ${state.cart.length ? `
            <div class="p-5 border-t border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900 space-y-1.5 text-xs">
                <div class="flex justify-between text-stone-500"><span>Subtotal</span><span>${fmtUSD(subtotal)}</span></div>
                ${discount > 0 ? `<div class="flex justify-between text-emerald-600 font-medium"><span>Promo (${esc(state.cartMeta.promoCode)})</span><span>- ${fmtUSD(discount)}</span></div>` : ''}
                <div class="flex justify-between text-stone-500"><span>Tax (8%)</span><span>${fmtUSD(tax)}</span></div>
                <div class="flex justify-between text-base font-bold pt-1.5 border-t border-stone-200 dark:border-stone-800">
                    <span>Grand Total (USD)</span><span class="text-amber-600 dark:text-amber-400">${fmtUSD(grand)}</span>
                </div>
                <button type="button" onclick="EB.submitStoreCheckout()" class="w-full mt-3 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-lg transition">
                    Place Order &rarr; Send to Cashier · ${fmtUSD(grand)}
                </button>
            </div>` : ''}
        `;
    }

    function renderReceiptModal(order) {
        const cust = getCustomer(order.customer_id);
        const totals = calcOrderTotals(order);
        const steps = ['Pending', 'Preparing', 'Ready', 'Completed'];
        const currentIdx = steps.indexOf(order.status);

        document.getElementById('receiptModalBody').innerHTML = `
            <div id="printableReceiptArea" class="p-6 space-y-5">
                <div class="flex items-start justify-between">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Ember &amp; Brew Official Ticket</span>
                        <h3 class="font-serif-display text-2xl font-bold">${esc(order.order_no)}</h3>
                        <p class="text-xs text-stone-500">${esc(order.order_date)} · ${esc(order.type || 'Dine-In')} · Paid via ${esc(order.payment || 'Card')}</p>
                    </div>
                    <button type="button" aria-label="Close receipt" onclick="EB.closeReceipt()" class="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 font-bold print:hidden">✕</button>
                </div>

                ${order.status === 'Cancelled' ? `<div class="p-3 rounded-xl bg-red-500/15 text-red-600 text-xs font-bold text-center">Order Cancelled</div>` : `
                <div class="p-4 rounded-2xl bg-stone-100 dark:bg-stone-800/80 print:hidden">
                    <div class="flex items-center justify-between text-xs font-semibold mb-2">
                        <span>Live Kitchen Status: <strong class="text-amber-600 dark:text-amber-400">${esc(order.status)}</strong></span>
                        ${currentIdx < steps.length - 1 ? `<button type="button" onclick="EB.advanceOrderStatus(${order.id})" class="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px]">Simulate Next Step &rarr;</button>` : `<span class="text-emerald-600">Served ✓</span>`}
                    </div>
                    <div class="grid grid-cols-4 gap-1.5">
                        ${steps.map((st, idx) => `
                            <div class="text-center">
                                <div class="h-2 rounded-full ${idx <= currentIdx ? 'bg-amber-600' : 'bg-stone-300 dark:bg-stone-700'}"></div>
                                <span class="text-[10px] mt-1 block ${idx <= currentIdx ? 'font-bold text-stone-900 dark:text-stone-100' : 'text-stone-400'}">${st}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>`}

                <div class="text-xs border-y border-dashed border-stone-300 dark:border-stone-700 py-3 space-y-1">
                    <div><strong>Customer:</strong> ${esc(cust.name)}</div>
                    <div><strong>Contact:</strong> ${esc(cust.email)} · ${esc(cust.phone)}</div>
                </div>

                <div class="space-y-2 text-xs">
                    ${(order.items || []).map(it => {
                        const prod = getProduct(it.product_id) || { name: 'Item', price: 0 };
                        const price = it.unit_price === undefined ? Number(prod.price) : Number(it.unit_price);
                        return `
                        <div class="flex justify-between gap-2">
                            <div>
                                <span class="font-bold">${it.quantity}× ${esc(prod.name)}</span>
                                ${it.options ? `<div class="text-[11px] text-stone-500">${esc(it.options)}</div>` : ''}
                            </div>
                            <span class="font-semibold whitespace-nowrap">${fmtUSD(price * it.quantity)}</span>
                        </div>`;
                    }).join('')}
                </div>

                <div class="border-t border-dashed border-stone-300 dark:border-stone-700 pt-3 space-y-1 text-xs">
                    <div class="flex justify-between"><span>Subtotal</span><span>${fmtUSD(totals.subtotal)}</span></div>
                    ${totals.discount > 0 ? `<div class="flex justify-between text-emerald-600"><span>Discount</span><span>- ${fmtUSD(totals.discount)}</span></div>` : ''}
                    <div class="flex justify-between"><span>Tax (8%)</span><span>${fmtUSD(totals.tax)}</span></div>
                    <div class="flex justify-between text-base font-bold pt-1"><span>Grand Total (USD)</span><span class="text-amber-600">${fmtUSD(totals.grand)}</span></div>
                </div>

                <div class="flex gap-2 pt-2 print:hidden">
                    <button type="button" onclick="window.print()" class="flex-1 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Print Thermal Receipt</button>
                    <button type="button" onclick="EB.closeReceipt()" class="flex-1 py-2.5 rounded-xl bg-stone-900 dark:bg-amber-600 text-white text-xs font-semibold">Done</button>
                </div>
            </div>`;
    }

    function renderAdminCrudModal(type) {
        const modal = document.getElementById('crudModal');
        const body = document.getElementById('crudModalBody');
        modal.classList.remove('hidden');

        if (type === 'product') {
            const p = state.editingProduct;
            body.innerHTML = `
                <h3 class="font-serif-display text-xl font-bold mb-4">${p.id ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
                <form onsubmit="EB.saveProductForm(event)" class="space-y-3 text-xs sm:text-sm">
                    <div class="flex items-center gap-3 p-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800">
                        <img id="modalImgPreview" src="${esc(p.image_url || FALLBACK_IMG)}" alt="Preview" class="w-16 h-16 rounded-xl object-cover">
                        <div class="text-xs text-stone-500">Paste any Unsplash or web image URL below to preview live.</div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <input name="name" aria-label="Product Name" placeholder="Product Name *" value="${esc(p.name)}" required class="col-span-2 px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        <input name="badge" aria-label="Badge" placeholder="Badge (e.g. Signature)" value="${esc(p.badge || '')}" class="px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <select name="category_id" aria-label="Category" class="px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                            ${state.db.categories.map(c => `<option value="${c.id}" ${Number(p.category_id) === Number(c.id) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
                        </select>
                        <input name="price" aria-label="Price in USD" type="number" step="0.01" placeholder="Price (USD) *" value="${esc(p.price)}" required class="px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        <input name="stock" aria-label="Stock quantity" type="number" placeholder="Stock *" value="${esc(p.stock)}" required class="px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    </div>
                    <input name="image_url" aria-label="Image URL" type="url" placeholder="https://images.unsplash.com/..." value="${esc(p.image_url || '')}"
                           oninput="if(this.value) document.getElementById('modalImgPreview').src = this.value"
                           class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <textarea name="description" aria-label="Description" rows="2" placeholder="Flavor notes & description..." class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">${esc(p.description || '')}</textarea>
                    <label class="flex items-center gap-2 text-xs">
                        <input type="checkbox" name="customizableDrink" ${p.customizableDrink ? 'checked' : ''} class="accent-amber-600">
                        <span>Enable beverage size, milk &amp; sweetness customizer</span>
                    </label>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" onclick="EB.closeCrudModal()" class="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Cancel</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold">Save Item</button>
                    </div>
                </form>`;
        } else if (type === 'category') {
            const c = state.editingCategory;
            body.innerHTML = `
                <h3 class="font-serif-display text-xl font-bold mb-4">${c.id ? 'Edit Category' : 'Add Category'}</h3>
                <form onsubmit="EB.saveCategoryForm(event)" class="space-y-3 text-sm">
                    <input name="name" aria-label="Category Name" placeholder="Category Name *" value="${esc(c.name)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <textarea name="description" aria-label="Category Description" rows="3" placeholder="Category description *" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">${esc(c.description)}</textarea>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" onclick="EB.closeCrudModal()" class="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Cancel</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold">Save Category</button>
                    </div>
                </form>`;
        } else {
            const c = state.editingCustomer;
            body.innerHTML = `
                <h3 class="font-serif-display text-xl font-bold mb-4">${c.id ? 'Edit Customer' : 'Register Customer'}</h3>
                <form onsubmit="EB.saveCustomerForm(event)" class="space-y-3 text-sm">
                    <input name="name" aria-label="Customer Full Name" placeholder="Full Name *" value="${esc(c.name)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <input name="email" aria-label="Customer Email" type="email" placeholder="Email Address *" value="${esc(c.email)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <input name="phone" aria-label="Customer Phone" placeholder="Phone Number *" value="${esc(c.phone)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" onclick="EB.closeCrudModal()" class="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Cancel</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold">Save Customer</button>
                    </div>
                </form>`;
        }
    }

    function renderMain() {
        const root = document.getElementById('appMainRoot');
        if (!root) return;
        if (state.view === 'storefront') root.innerHTML = renderStorefrontView();
        else if (state.view === 'pos') root.innerHTML = renderPosView();
        else if (state.view === 'kitchen') root.innerHTML = renderKitchenView();
        else root.innerHTML = renderAdminView();

        if (state.view === 'admin') {
            setTimeout(renderCharts, 40);
        }
    }

    function renderAll() {
        applyTheme();
        renderHeaderCounts();
        renderMain();
    }

    document.addEventListener('DOMContentLoaded', renderAll);
})();
