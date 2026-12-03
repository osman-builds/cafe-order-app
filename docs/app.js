// Ember & Brew — Fullstack Interactive RBAC Portfolio Engine (LocalStorage + Chart.js)
(function () {
    const STORAGE_KEY = 'ember_brew_studio_usd_v2';
    const SESSION_KEY = 'ember_brew_session_v1';
    const FALLBACK_IMG = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80';

    globalThis.addEventListener('error', function (event) {
        const target = event.target;
        if (target?.tagName === 'IMG' && target.src !== FALLBACK_IMG) {
            target.src = FALLBACK_IMG;
        }
    }, true);

    const ROLE_VIEWS = {
        guest: ['storefront', 'my-orders'],
        customer: ['storefront', 'my-orders'],
        cashier: ['pos', 'kitchen', 'storefront'],
        admin: ['admin', 'pos', 'kitchen', 'storefront']
    };

    function canAccessView(role, view) {
        return (ROLE_VIEWS[role] || ROLE_VIEWS.guest).includes(view);
    }

    function isStaff(role) {
        return role === 'cashier' || role === 'admin';
    }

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

    function loadSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            if (!raw) return { role: 'guest', name: '', email: '', phone: '', customerId: null };
            const parsed = JSON.parse(raw);
            if (!ROLE_VIEWS[parsed.role]) {
                return { role: 'guest', name: '', email: '', phone: '', customerId: null };
            }
            return parsed;
        } catch {
            return { role: 'guest', name: '', email: '', phone: '', customerId: null };
        }
    }

    function getDefaultViewForRole(role) {
        if (role === 'admin') return 'admin';
        if (role === 'cashier') return 'pos';
        return 'storefront';
    }

    function getRoleBadgeClass(role) {
        if (role === 'admin') return 'bg-amber-400 text-stone-950';
        if (role === 'cashier') return 'bg-sky-400 text-stone-950';
        return 'bg-emerald-400 text-stone-950';
    }

    const initialSession = loadSession();

    const state = {
        db: loadState(),
        session: initialSession,
        view: getDefaultViewForRole(initialSession.role),
        adminTab: 'products',
        authModalTab: 'customer',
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
            customerMode: 'new',
            customerId: 1,
            guestName: initialSession.name || '',
            guestEmail: initialSession.email || '',
            guestPhone: initialSession.phone || ''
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

    function saveSession() {
        localStorage.setItem(SESSION_KEY, JSON.stringify(state.session));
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
        const sym = document.getElementById('themeIconSymbol');
        const txt = document.getElementById('themeIconText');
        if (sym) sym.textContent = state.dark ? '☀' : '☾';
        if (txt) txt.textContent = state.dark ? 'Light' : 'Dark';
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

    function registerOrFindCustomer(name, email, phone) {
        const cleanName = name.trim();
        const cleanEmail = (email || '').trim() || `${cleanName.toLowerCase().replaceAll(/[^a-z0-9]+/g, '.')}@guest.emberandbrew.com`;
        const cleanPhone = (phone || '').trim() || '+1 (555) 000-0199';

        const existing = state.db.customers.find(c =>
            c.email.toLowerCase() === cleanEmail.toLowerCase() ||
            c.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (existing) return existing;

        const created = {
            id: nextId(state.db.customers),
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone
        };
        state.db.customers.unshift(created);
        return created;
    }

    function getMyOrders() {
        if (state.session.customerId) {
            return state.db.orders.filter(o => Number(o.customer_id) === Number(state.session.customerId));
        }
        return state.db.orders.slice(0, 3);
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

        // ---------------- RBAC AUTH & SESSION ----------------
        openAuthModal(tab = 'customer') {
            this.toggleMobileMenu(false);
            state.authModalTab = tab;
            renderAuthModal();
            document.getElementById('authModal').classList.remove('hidden');
        },
        closeAuthModal() {
            document.getElementById('authModal').classList.add('hidden');
        },
        setAuthModalTab(tab) {
            state.authModalTab = tab;
            renderAuthModal();
        },
        submitCustomerProfile(e) {
            e.preventDefault();
            const f = e.target;
            const name = f.name.value.trim();
            const email = f.email.value.trim();
            const phone = f.phone.value.trim();
            if (!name) return toast('Please enter your name to continue.', 'error');

            const cust = registerOrFindCustomer(name, email, phone);
            saveDb();

            state.session = {
                role: 'customer',
                name: cust.name,
                email: cust.email,
                phone: cust.phone,
                customerId: cust.id
            };
            state.cartMeta.guestName = cust.name;
            state.cartMeta.guestEmail = cust.email;
            state.cartMeta.guestPhone = cust.phone;
            state.cartMeta.customerId = cust.id;
            saveSession();

            state.view = 'storefront';
            this.closeAuthModal();
            renderAll();
            toast(`Welcome, ${cust.name}! Your orders will now appear under your name.`);
        },
        signInRole(role, customName = '') {
            if (role === 'cashier') {
                state.session = {
                    role: 'cashier',
                    name: customName.trim() || 'Counter Cashier',
                    email: 'cashier@emberandbrew.com',
                    phone: '',
                    customerId: null
                };
                state.view = 'pos';
                toast(`Signed in as ${state.session.name}.`, 'info');
            } else if (role === 'admin') {
                state.session = {
                    role: 'admin',
                    name: customName.trim() || 'Store Manager',
                    email: 'admin@emberandbrew.com',
                    phone: '',
                    customerId: null
                };
                state.view = 'admin';
                toast(`Signed in as ${state.session.name}.`, 'info');
            }
            saveSession();
            this.closeAuthModal();
            renderAll();
        },
        submitStaffLogin(e) {
            e.preventDefault();
            const f = e.target;
            const name = f.staff_name.value.trim();
            const role = f.staff_role.value;
            this.signInRole(role, name);
        },
        signOut() {
            this.toggleMobileMenu(false);
            state.session = { role: 'guest', name: '', email: '', phone: '', customerId: null };
            saveSession();
            state.view = 'storefront';
            renderAll();
            toast('Signed out — returned to public Storefront.', 'info');
        },

        setView(view) {
            this.toggleMobileMenu(false);
            if (!canAccessView(state.session.role, view)) {
                toast('Please sign in to access this page.', 'error');
                this.openAuthModal('staff');
                return;
            }
            state.view = view;
            renderAll();
            globalThis.scrollTo({ top: 0, behavior: 'smooth' });
        },
        setAdminTab(tab) {
            if (state.session.role !== 'admin') return;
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
            if (state.session.role !== 'admin') return toast('Admin role required.', 'error');
            if (!confirm('Reset Ember & Brew demo data back to the original seeded state?')) return;
            localStorage.removeItem(STORAGE_KEY);
            state.db = cloneSeed();
            state.cart = [];
            state.posTicket.items = [];
            saveDb();
            renderAll();
            toast('Demo database restored to initial state.', 'info');
        },

        // ---------------- STOREFRONT & CUSTOMIZER ----------------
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

        // ---------------- CART & CHECKOUT ----------------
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
            renderHeader();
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
                const name = (document.getElementById('guestNameInput')?.value || state.session.name || '').trim();
                const email = (document.getElementById('guestEmailInput')?.value || state.session.email || '').trim();
                const phone = (document.getElementById('guestPhoneInput')?.value || state.session.phone || '').trim();
                if (!name) {
                    return toast('Please enter your name so we can call it when your order is ready!', 'error');
                }
                const cust = registerOrFindCustomer(name, email, phone);
                customerId = cust.id;
                state.cartMeta.guestName = cust.name;
                state.cartMeta.guestEmail = cust.email;
                state.cartMeta.guestPhone = cust.phone;

                // Automatically remember guest as customer if not logged in as staff
                if (!isStaff(state.session.role)) {
                    state.session = {
                        role: 'customer',
                        name: cust.name,
                        email: cust.email,
                        phone: cust.phone,
                        customerId: cust.id
                    };
                    saveSession();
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
            toast(`Order ${newOrder.order_no} placed! Sent to Cashier queue.`);
        },

        // ---------------- POS TERMINAL (Cashier / Admin only) ----------------
        setPosCategory(cat) {
            state.posFilter.category = cat;
            renderMain();
        },
        setPosSearch(val) {
            state.posFilter.search = val;
            renderPosGridOnly();
        },
        posAddItem(productId) {
            if (!isStaff(state.session.role)) return toast('Staff login required.', 'error');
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
            if (!isStaff(state.session.role)) return toast('Staff login required.', 'error');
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

        // ---------------- KITCHEN & RECEIPT ----------------
        advanceOrderStatus(orderId) {
            if (!isStaff(state.session.role)) {
                return toast('Only signed-in Cashier or Admin staff can update kitchen order status.', 'error');
            }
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
            if (!isStaff(state.session.role)) return toast('Staff login required.', 'error');
            const order = state.db.orders.find(o => Number(o.id) === Number(orderId));
            if (!order) return;
            order.status = status;
            saveDb();
            renderAll();
            toast(`${order.order_no} status updated to ${status}.`);
        },
        openLatestOrderTracker() {
            const mine = getMyOrders();
            if (!mine.length) return toast('Place an order first to track it live!', 'info');
            this.openReceipt(mine[0].id);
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

        // ---------------- ADMIN CRUD (Admin Role Enforced) ----------------
        adjustStock(productId, delta) {
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
            const p = getProduct(productId);
            if (!p) return;
            p.stock = Math.max(0, Number(p.stock) + delta);
            saveDb();
            renderMain();
        },
        openProductModal(productId = null) {
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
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
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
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
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
            const p = getProduct(id);
            if (!p || !confirm(`Delete product "${p.name}"?`)) return;
            state.db.products = state.db.products.filter(x => x.id !== id);
            saveDb();
            renderAll();
            toast(`Deleted "${p.name}".`, 'info');
        },
        openCategoryModal(catId = null) {
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
            state.editingCategory = catId
                ? structuredClone(getCategory(catId))
                : { id: null, name: '', description: '' };
            renderAdminCrudModal('category');
        },
        saveCategoryForm(e) {
            e.preventDefault();
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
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
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
            const c = getCategory(id);
            if (!confirm(`Delete category "${c.name}" and its products?`)) return;
            state.db.categories = state.db.categories.filter(x => x.id !== id);
            state.db.products = state.db.products.filter(p => p.category_id !== id);
            saveDb();
            renderAll();
            toast(`Category "${c.name}" deleted.`, 'info');
        },
        openCustomerModal(custId = null) {
            if (!isStaff(state.session.role)) return toast('Staff login required.', 'error');
            state.editingCustomer = custId
                ? structuredClone(getCustomer(custId))
                : { id: null, name: '', email: '', phone: '' };
            renderAdminCrudModal('customer');
        },
        saveCustomerForm(e) {
            e.preventDefault();
            if (!isStaff(state.session.role)) return toast('Staff login required.', 'error');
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
                state.db.customers.unshift({ id: newId, name, email, phone });
                state.posTicket.customerId = newId;
                toast(`Customer "${name}" registered.`);
            }
            saveDb();
            this.closeCrudModal();
            renderAll();
        },
        deleteCustomer(id) {
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
            const c = getCustomer(id);
            if (!confirm(`Delete customer "${c.name}" and their orders?`)) return;
            state.db.customers = state.db.customers.filter(x => x.id !== id);
            state.db.orders = state.db.orders.filter(o => o.customer_id !== id);
            saveDb();
            renderAll();
            toast(`Customer "${c.name}" removed.`, 'info');
        },
        deleteOrder(id) {
            if (state.session.role !== 'admin') return toast('You do not have permission for this action.', 'error');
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
        renderHeader();
    }

    // ---------------- RBAC-AWARE HEADER RENDERER ----------------
    function getNavItemsForRole() {
        const role = state.session.role;
        const activeKitchenCount = state.db.orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status)).length;
        const myOrdersCount = getMyOrders().length;

        if (role === 'admin') {
            return [
                { id: 'admin', label: 'Admin Studio' },
                { id: 'pos', label: 'Cashier POS' },
                { id: 'kitchen', label: 'Kitchen Board', badge: activeKitchenCount },
                { id: 'storefront', label: 'Storefront' }
            ];
        }
        if (role === 'cashier') {
            return [
                { id: 'pos', label: 'Cashier POS' },
                { id: 'kitchen', label: 'Kitchen Board', badge: activeKitchenCount },
                { id: 'storefront', label: 'Storefront' }
            ];
        }
        return [
            { id: 'storefront', label: 'Menu Storefront' },
            { id: 'my-orders', label: 'My Orders', badge: myOrdersCount }
        ];
    }

    function renderHeader() {
        const cartCount = state.cart.reduce((s, i) => s + i.quantity, 0);
        const cartBadge = document.getElementById('navCartCount');
        if (cartBadge) {
            cartBadge.textContent = cartCount;
            cartBadge.classList.toggle('hidden', cartCount === 0);
        }

        const role = state.session.role;
        const navItems = getNavItemsForRole();

        const desktopNav = document.getElementById('desktopNavTabs');
        if (desktopNav) {
            desktopNav.innerHTML = navItems.map(item => {
                const active = state.view === item.id;
                const cls = active
                    ? 'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-amber-600 text-white shadow transition inline-flex items-center gap-1.5'
                    : 'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium text-stone-300 hover:text-white hover:bg-white/10 transition inline-flex items-center gap-1.5';
                const badgeHtml = item.badge > 0
                    ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] leading-none bg-emerald-500 text-stone-950 font-bold">${item.badge}</span>`
                    : '';
                return `<button type="button" data-click="setView" data-arg="${item.id}" class="${cls}"><span>${esc(item.label)}</span>${badgeHtml}</button>`;
            }).join('');
        }

        const roleBadgeCls = getRoleBadgeClass(role);
        const authTabForRole = isStaff(role) ? 'staff' : 'customer';

        const desktopAuth = document.getElementById('desktopAuthControls');
        if (desktopAuth) {
            if (role === 'guest') {
                desktopAuth.innerHTML = `
                    <button type="button" data-click="openAuthModal" data-arg="customer"
                            class="h-9 px-3.5 rounded-full text-xs font-semibold border border-white/20 hover:bg-white/10 transition whitespace-nowrap">
                        Sign In
                    </button>`;
            } else {
                desktopAuth.innerHTML = `
                    <button type="button" data-click="openAuthModal" data-arg="${authTabForRole}"
                            class="h-9 px-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold inline-flex items-center gap-2 transition whitespace-nowrap">
                        <span class="max-w-[110px] truncate">${esc(state.session.name)}</span>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${roleBadgeCls}">${esc(role)}</span>
                    </button>
                    <button type="button" data-click="signOut"
                            class="h-9 px-3 rounded-full text-xs font-semibold border border-white/15 text-stone-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap">
                        Sign Out
                    </button>`;
            }
        }

        const mobileNav = document.getElementById('mobileNavMenu');
        if (mobileNav) {
            const canShowMobileInstall = !isStandaloneMode()
                && !pwaState.installed
                && Boolean(pwaState.deferredPrompt || pwaState.isIos);
            const mobileInstallHtml = canShowMobileInstall
                ? '<div class="pt-3 mt-3 border-t border-white/10"><button type="button" data-click="promptInstallApp" class="w-full py-2.5 px-3 rounded-xl text-xs font-semibold bg-amber-600/20 border border-amber-500/40 text-amber-300 hover:bg-amber-600/30 transition">Install Ember &amp; Brew App</button></div>'
                : '';

            mobileNav.innerHTML = `
                <div class="grid grid-cols-2 gap-2 mb-3">
                    ${navItems.map(item => {
                        const active = state.view === item.id;
                        const cls = active
                            ? 'bg-amber-600 text-white shadow'
                            : 'bg-white/5 text-stone-200 border border-white/10 hover:bg-white/10';
                        const badgeHtml = item.badge > 0
                            ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] leading-none bg-emerald-500 text-stone-950 font-bold">${item.badge}</span>`
                            : '';
                        return `<button type="button" data-click="setView" data-arg="${item.id}" class="w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition ${cls}">
                            <span>${esc(item.label)}</span>${badgeHtml}
                        </button>`;
                    }).join('')}
                </div>
                <div class="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    ${role === 'guest' ? `
                        <button type="button" data-click="openAuthModal" data-arg="customer" class="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white text-center transition">
                            Your Name / Sign In
                        </button>
                        <button type="button" data-click="openAuthModal" data-arg="staff" class="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-center transition">
                            Staff Sign In
                        </button>
                    ` : `
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="text-xs font-semibold truncate">${esc(state.session.name)}</span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${roleBadgeCls}">${esc(role)}</span>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <button type="button" data-click="openAuthModal" data-arg="staff" class="py-1.5 px-3 rounded-xl text-xs font-semibold bg-white/10 text-amber-300">Switch</button>
                            <button type="button" data-click="signOut" class="py-1.5 px-3 rounded-xl text-xs font-semibold border border-white/20 text-stone-200">Sign Out</button>
                        </div>
                    `}
                </div>
                ${mobileInstallHtml}`;
        }
    }

    // ---------------- RBAC SIGN IN & VISITOR NAME MODAL ----------------
    function renderAuthModal() {
        const isCustTab = state.authModalTab === 'customer';
        const isCustomerSession = state.session.role === 'customer';
        const custName = isCustomerSession ? state.session.name : '';
        const custEmail = isCustomerSession ? state.session.email : '';
        const custPhone = isCustomerSession ? state.session.phone : '';

        document.getElementById('authModalBody').innerHTML = `
            <div class="p-6 space-y-5">
                <div class="flex items-start justify-between">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Ember &amp; Brew</span>
                        <h3 class="font-serif-display text-2xl font-bold">Sign In</h3>
                    </div>
                    <button type="button" aria-label="Close sign in" data-click="closeAuthModal" class="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 font-bold">✕</button>
                </div>

                <div class="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-stone-100 dark:bg-stone-800">
                    <button type="button" data-click="setAuthModalTab" data-arg="customer"
                        class="py-2 rounded-xl text-xs font-bold transition ${isCustTab ? 'bg-amber-600 text-white shadow' : 'text-stone-600 dark:text-stone-300'}">
                        Customer
                    </button>
                    <button type="button" data-click="setAuthModalTab" data-arg="staff"
                        class="py-2 rounded-xl text-xs font-bold transition ${isCustTab ? 'text-stone-600 dark:text-stone-300' : 'bg-stone-900 dark:bg-amber-600 text-white shadow'}">
                        Staff Sign In
                    </button>
                </div>

                ${isCustTab ? `
                <form data-submit="submitCustomerProfile" class="space-y-3 text-xs sm:text-sm">
                    <p class="text-xs text-stone-500 dark:text-stone-400">
                        Enter your own name to personalize orders, digital receipts, and live kitchen tracking.
                    </p>
                    <div>
                        <label for="authCustName" class="block text-xs font-semibold mb-1">Your Name <span class="text-red-500">*</span></label>
                        <input id="authCustName" name="name" type="text" required
                               value="${esc(custName)}"
                               placeholder="e.g. Alex Rivera"
                               class="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label for="authCustEmail" class="block text-xs font-semibold mb-1">Email (optional)</label>
                            <input id="authCustEmail" name="email" type="email"
                                   value="${esc(custEmail)}"
                                   placeholder="alex@example.com"
                                   class="w-full px-3 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        </div>
                        <div>
                            <label for="authCustPhone" class="block text-xs font-semibold mb-1">Phone (optional)</label>
                            <input id="authCustPhone" name="phone" type="text"
                                   value="${esc(custPhone)}"
                                   placeholder="+1 (555) 123-4567"
                                   class="w-full px-3 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        </div>
                    </div>
                    <button type="submit" class="w-full py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow transition">
                        Continue as Customer
                    </button>
                </form>
                ` : `
                <div class="space-y-4">
                    <p class="text-xs text-stone-500 dark:text-stone-400">
                        Sign in to your team workspace.
                    </p>
                    <form data-submit="submitStaffLogin" class="space-y-3 text-xs sm:text-sm">
                        <div>
                            <label for="staffNameInput" class="block text-xs font-semibold mb-1">Display Name (optional)</label>
                            <input id="staffNameInput" name="staff_name" type="text"
                                   placeholder="Enter your name"
                                   class="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        </div>
                        <div>
                            <label for="staffRoleSelect" class="block text-xs font-semibold mb-1">Department</label>
                            <select id="staffRoleSelect" name="staff_role" class="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                                <option value="cashier">Cashier</option>
                                <option value="admin">Store Manager</option>
                            </select>
                        </div>
                        <button type="submit" class="w-full py-3 rounded-2xl bg-stone-900 dark:bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow transition">
                            Continue &rarr;
                        </button>
                    </form>
                    <div class="grid grid-cols-2 gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
                        <button type="button" data-click="signInRole" data-arg="cashier" class="p-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 text-left hover:bg-sky-500/20 transition">
                            <div class="text-xs font-bold text-sky-600 dark:text-sky-400">Cashier</div>
                            <div class="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">Counter &amp; Bar</div>
                        </button>
                        <button type="button" data-click="signInRole" data-arg="admin" class="p-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-left hover:bg-amber-500/20 transition">
                            <div class="text-xs font-bold text-amber-600 dark:text-amber-400">Store Manager</div>
                            <div class="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">Operations</div>
                        </button>
                    </div>
                </div>
                `}
            </div>`;
    }

    // ---------------- STOREFRONT VIEW ----------------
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
                <button type="button" data-click="openCustomizer" data-arg="${p.id}" class="relative h-52 w-full overflow-hidden bg-stone-200 dark:bg-stone-800 text-left">
                    <img src="${esc(safeImageUrl(p.image_url))}" alt="${esc(p.name)}" loading="lazy" class="w-full h-full object-cover">
                    <span class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60"></span>
                    ${p.badge ? `<span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-stone-950/80 text-amber-200 backdrop-blur-md">${esc(p.badge)}</span>` : ''}
                    <span class="absolute bottom-3 left-3 text-xs font-medium text-white/90 bg-black/45 px-2.5 py-1 rounded-full backdrop-blur-sm">${esc(cat.name)}</span>
                    ${lowStockBadge}
                </button>
                <div class="p-5 flex-1 flex flex-col">
                    <div class="flex items-start justify-between gap-2 mb-1.5">
                        <h3 class="font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-snug">
                            <button type="button" data-click="openCustomizer" data-arg="${p.id}" class="text-left hover:text-amber-600 transition">${esc(p.name)}</button>
                        </h3>
                        <span class="font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap">${fmtUSD(p.price)}</span>
                    </div>
                    <p class="text-xs sm:text-sm text-stone-500 dark:text-stone-400 line-clamp-2 flex-1 mb-4">${esc(p.description)}</p>
                    <div class="grid grid-cols-2 gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
                        <button type="button" data-click="openCustomizer" data-arg="${p.id}" ${soldOut ? 'disabled' : ''}
                                class="py-2.5 px-3 rounded-xl text-xs font-semibold border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:border-amber-600 hover:text-amber-600 transition whitespace-nowrap disabled:opacity-40">
                            Customize
                        </button>
                        <button type="button" data-click="quickAdd" data-arg="${p.id}" ${soldOut ? 'disabled' : ''}
                                class="py-2.5 px-3 rounded-xl text-xs font-semibold bg-stone-900 dark:bg-amber-600 text-white hover:bg-amber-600 dark:hover:bg-amber-500 transition whitespace-nowrap disabled:opacity-40">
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
            return `<button type="button" data-click="setStoreCategory" data-arg="${c.id}" class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${activeCls}">${esc(c.name)}</button>`;
        }).join('');

        const greeting = state.session.name
            ? `Welcome back, ${esc(state.session.name)} · Order Ahead &amp; Table Service`
            : 'Specialty Café Open · Order Ahead &amp; Table Service';

        return `
        <section class="relative rounded-[2rem] overflow-hidden mb-10 shadow-2xl border border-stone-800/30">
            <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=85"
                 alt="Ember & Brew Espresso Bar"
                 class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-gradient-to-r from-stone-950/95 via-stone-950/80 to-stone-950/40"></div>

            <div class="relative z-10 px-5 py-10 sm:px-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div class="lg:col-span-7 min-w-0 eb-grid-child text-white">
                    <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wide uppercase mb-5">
                        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                        <span>${greeting}</span>
                    </div>
                    <h1 class="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-5">
                        Small-Batch Roasting.<br><span class="text-amber-400 italic">Artisanal Hospitality.</span>
                    </h1>
                    <p class="text-stone-300 text-sm sm:text-lg max-w-xl mb-7 leading-relaxed">
                        Choose from our complete specialty espresso, ceremonial matcha, and freshly laminated bakery menu — add your name at checkout and track your order live.
                    </p>
                    <div class="grid grid-cols-1 sm:flex sm:flex-wrap gap-3">
                        <a href="#menuExplorer" class="w-full sm:w-auto text-center px-6 py-3.5 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow-lg shadow-amber-900/30 transition">
                            Order From Menu &darr;
                        </a>
                        <button type="button" data-click="openLatestOrderTracker" class="w-full sm:w-auto text-center px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition">
                            Track Active Order
                        </button>
                        ${state.session.role === 'guest' ? `
                        <button type="button" data-click="openAuthModal" data-arg="customer" class="w-full sm:w-auto text-center px-6 py-3.5 rounded-full bg-stone-900/70 hover:bg-stone-900 text-amber-300 font-semibold text-sm border border-amber-500/30 transition">
                            Personalize With Your Name
                        </button>` : ''}
                    </div>
                </div>

                <div class="lg:col-span-5 min-w-0 eb-grid-child">
                    <div class="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 p-5 sm:p-6 text-white shadow-2xl">
                        <div class="flex items-center justify-between gap-2 mb-4">
                            <span class="text-xs uppercase tracking-wider text-amber-300 font-bold">House Perks &amp; Promo Codes</span>
                            <span class="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold whitespace-nowrap shrink-0">Active Now</span>
                        </div>
                        <div class="space-y-3 text-sm">
                            <div class="p-3 rounded-2xl bg-black/30 flex items-center justify-between gap-2">
                                <div class="min-w-0">
                                    <div class="font-bold text-amber-200">EMBER10</div>
                                    <div class="text-xs text-stone-300">10% off your entire cart at checkout</div>
                                </div>
                                <span class="text-xs font-mono px-2.5 py-1 rounded-lg bg-white/10 whitespace-nowrap shrink-0">10% OFF</span>
                            </div>
                            <div class="p-3 rounded-2xl bg-black/30 flex items-center justify-between gap-2">
                                <div class="min-w-0">
                                    <div class="font-bold text-amber-200">BREW15</div>
                                    <div class="text-xs text-stone-300">15% Specialty Roaster Club reward</div>
                                </div>
                                <span class="text-xs font-mono px-2.5 py-1 rounded-lg bg-white/10 whitespace-nowrap shrink-0">15% OFF</span>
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

        <section class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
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
                    <h3 class="font-bold text-stone-900 dark:text-stone-100">Live Order Tracking</h3>
                    <p class="text-xs text-stone-500 dark:text-stone-400 mt-1">Follow every cup in real time from our espresso bar straight to counter pickup.</p>
                </div>
            </div>
        </section>

        <section id="menuExplorer" class="scroll-mt-24">
            <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Handcrafted Daily</span>
                    <h2 class="font-serif-display text-3xl font-bold text-stone-900 dark:text-stone-100">Full Café Menu</h2>
                </div>
                <div class="grid grid-cols-1 sm:flex gap-2.5 w-full md:w-auto">
                    <input type="search"
                           aria-label="Search menu items"
                           placeholder="Search espresso, matcha, croissant..."
                           value="${esc(state.storeFilter.search)}"
                           data-input="setStoreSearch"
                           class="px-4 py-2.5 rounded-2xl text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-amber-500 w-full sm:w-64">
                    <select aria-label="Sort menu items"
                            data-change="setStoreSort"
                            class="px-4 py-2.5 rounded-2xl text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-amber-500 w-full sm:w-auto">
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

    // ---------------- CUSTOMER "MY ORDERS" VIEW ----------------
    function renderMyOrdersView() {
        const orders = getMyOrders();
        const heading = state.session.name
            ? `Orders for ${esc(state.session.name)}`
            : 'Recent Café Orders';

        return `
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Order Tracking</span>
                <h2 class="font-serif-display text-2xl sm:text-3xl font-bold">${heading}</h2>
                <p class="text-xs sm:text-sm text-stone-500 mt-1">Follow your order status in real time.</p>
            </div>
            <div class="flex">
                <button type="button" data-click="setView" data-arg="storefront" class="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-semibold bg-amber-600 text-white text-center">+ New Order</button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${orders.length ? orders.map(o => {
                const totals = calcOrderTotals(o);
                const cust = getCustomer(o.customer_id);
                return `
                <div class="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 shadow-sm flex flex-col">
                    <div class="flex items-center justify-between mb-2">
                        <span class="font-bold text-amber-700 dark:text-amber-400">${esc(o.order_no)}</span>
                        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">${esc(o.status)}</span>
                    </div>
                    <div class="text-xs text-stone-500 mb-3">${esc(cust.name)} · ${esc(o.order_date)} · ${esc(o.type || 'Dine-In')}</div>
                    <ul class="space-y-1.5 text-xs border-y border-stone-100 dark:border-stone-800 py-3 my-2 flex-1">
                        ${(o.items || []).map(it => {
                            const prod = getProduct(it.product_id) || { name: 'Item' };
                            return `<li><strong>${it.quantity}×</strong> ${esc(prod.name)}</li>`;
                        }).join('')}
                    </ul>
                    <div class="flex items-center justify-between pt-2">
                        <span class="font-bold text-sm">${fmtUSD(totals.grand)}</span>
                        <button type="button" data-click="openReceipt" data-arg="${o.id}" class="px-4 py-2 rounded-full text-xs font-semibold bg-stone-900 dark:bg-amber-600 text-white">
                            Track &amp; Receipt
                        </button>
                    </div>
                </div>`;
            }).join('') : `
                <div class="col-span-full py-16 text-center rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <p class="font-semibold">No orders placed yet under your name.</p>
                    <button type="button" data-click="setView" data-arg="storefront" class="mt-4 px-5 py-2.5 rounded-full bg-amber-600 text-white text-xs font-semibold">Browse Menu</button>
                </div>`}
        </div>`;
    }

    // ---------------- POS VIEW (Cashier / Admin) ----------------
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
            <button type="button" data-click="posAddItem" data-arg="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}
                class="text-left group rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 hover:border-amber-500 hover:shadow-md transition flex flex-col disabled:opacity-40">
                <div class="relative h-28 w-full rounded-xl overflow-hidden mb-2.5 bg-stone-100 dark:bg-stone-800">
                    <img src="${esc(safeImageUrl(p.image_url))}" alt="${esc(p.name)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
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
                <button type="button" data-click="posClearTicket" class="text-xs font-semibold text-red-600 hover:underline">Clear</button>
            </div>

            <div class="space-y-2.5 my-3">
                <div class="flex gap-2">
                    <select aria-label="Select customer" data-change="posSetField" data-arg="customerId"
                            class="flex-1 min-w-0 px-3 py-2 rounded-xl text-xs sm:text-sm bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        ${state.db.customers.map(c => `<option value="${c.id}" ${Number(state.posTicket.customerId) === Number(c.id) ? 'selected' : ''}>${esc(c.name)} (${esc(c.phone)})</option>`).join('')}
                    </select>
                    <button type="button" data-click="openCustomerModal" class="px-3 py-2 rounded-xl text-xs font-semibold bg-amber-600 text-white hover:bg-amber-500 shrink-0 whitespace-nowrap">+ Guest</button>
                </div>

                <div class="grid grid-cols-2 gap-2">
                    ${['Dine-In', 'Takeaway'].map(t => {
                        const cls = state.posTicket.type === t
                            ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent'
                            : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300';
                        return `<button type="button" data-click="posSetField" data-arg="type" data-arg2="${t}" class="py-2 rounded-xl text-xs font-semibold border transition ${cls}">${t}</button>`;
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
                            <button type="button" data-click="posStepQty" data-arg="${idx}" data-arg2="-1" class="w-6 h-6 rounded-lg bg-stone-200 dark:bg-stone-700 text-xs font-bold">-</button>
                            <span class="w-5 text-center text-xs font-bold">${item.quantity}</span>
                            <button type="button" data-click="posStepQty" data-arg="${idx}" data-arg2="1" class="w-6 h-6 rounded-lg bg-stone-200 dark:bg-stone-700 text-xs font-bold">+</button>
                        </div>
                        <div class="text-xs font-bold w-16 text-right">${fmtUSD(item.unit_price * item.quantity)}</div>
                    </div>`;
                }).join('') : `<div class="py-10 text-center text-xs text-stone-400">Tap any product tile on the left to build an order.</div>`}
            </div>

            <div class="pt-3 space-y-2 text-xs">
                <label class="flex items-center justify-between cursor-pointer">
                    <span class="text-stone-600 dark:text-stone-300 font-medium">Apply 10% Staff / Member Discount</span>
                    <input type="checkbox" ${state.posTicket.staffDiscount ? 'checked' : ''} data-change="posSetField" data-arg="staffDiscount" data-bool="1" class="rounded accent-amber-600">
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
                        return `<button type="button" data-click="posSetField" data-arg="payment" data-arg2="${pm}" class="py-2 rounded-xl text-[11px] font-semibold border ${cls}">${pm}</button>`;
                    }).join('')}
                </div>

                ${state.posTicket.payment === 'Cash' ? `
                <div class="flex items-center justify-between gap-2 pt-1">
                    <input type="number" step="0.50" aria-label="Cash tendered in USD" placeholder="Cash tendered ($)" value="${esc(state.posTicket.cashTendered)}"
                           data-input="posSetField" data-arg="cashTendered"
                           class="w-1/2 px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs">
                    <span class="text-xs font-semibold text-emerald-600">Change: ${fmtUSD(changeDue)}</span>
                </div>` : ''}

                <button type="button" data-click="posChargeOrder"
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
            return `<button type="button" data-click="setPosCategory" data-arg="${c.id}" class="px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${cls}">${esc(c.name)}</button>`;
        }).join('');

        return `
        <div class="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Counter Register · ${esc(state.session.role.toUpperCase())}</span>
                <h2 class="font-serif-display text-2xl sm:text-3xl font-bold">Cashier POS Terminal</h2>
            </div>
            <input type="search" aria-label="Quick filter POS items" placeholder="Quick filter item..." value="${esc(state.posFilter.search)}"
                   data-input="setPosSearch"
                   class="px-4 py-2.5 rounded-2xl text-sm bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 w-full sm:w-64">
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

    // ---------------- KITCHEN KANBAN VIEW (Cashier / Admin) ----------------
    function renderKitchenView() {
        const columns = [
            { status: 'Pending',   title: '1. Cashier Queue',     badgeClass: 'bg-amber-500/20 text-amber-600 dark:text-amber-400', btnLabel: 'Send to Kitchen →' },
            { status: 'Preparing', title: '2. Kitchen Preparing', badgeClass: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',   btnLabel: 'Mark Ready →' },
            { status: 'Ready',     title: '3. Ready for Pickup',  badgeClass: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400', btnLabel: 'Complete Order ✓' },
            { status: 'Completed', title: '4. Completed',         badgeClass: 'bg-stone-500/20 text-stone-600 dark:text-stone-400', btnLabel: null }
        ];

        return `
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Real-Time Order Pipeline</span>
                <h2 class="font-serif-display text-2xl sm:text-3xl font-bold">Cashier &amp; Kitchen Preparation Board</h2>
            </div>
            <button type="button" data-click="setView" data-arg="pos" class="w-full sm:w-auto px-4 py-2.5 rounded-full text-xs font-semibold bg-amber-600 text-white hover:bg-amber-500">+ New Counter Ticket</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            ${columns.map(col => {
                const orders = state.db.orders.filter(o => o.status === col.status);
                return `
                <div class="rounded-3xl bg-stone-100/90 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800 p-4 flex flex-col min-h-[320px]">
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
                                <div class="flex items-center justify-between gap-2 text-xs pt-1">
                                    <button type="button" data-click="openReceipt" data-arg="${o.id}" class="text-stone-500 hover:text-amber-600 font-semibold underline">Receipt (${fmtUSD(totals.grand)})</button>
                                    ${col.btnLabel ? `<button type="button" data-click="advanceOrderStatus" data-arg="${o.id}" class="px-3 py-1.5 rounded-xl bg-stone-900 dark:bg-amber-600 text-white font-semibold text-[11px] hover:bg-amber-600 transition whitespace-nowrap">${col.btnLabel}</button>` : ''}
                                </div>
                            </div>`;
                        }).join('') : `<div class="py-10 text-center text-xs text-stone-400">No tickets in ${col.status}</div>`}
                    </div>
                </div>`;
            }).join('')}
        </div>`;
    }

    // ---------------- ADMIN STUDIO VIEW (Admin Only) ----------------
    function renderAdminTabContent() {
        if (state.adminTab === 'products') {
            return `
                <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h3 class="font-bold text-lg">Menu Catalog (${state.db.products.length} items)</h3>
                    <button type="button" data-click="openProductModal" class="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">+ Add Menu Item</button>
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
                                            <img src="${esc(safeImageUrl(p.image_url))}" alt="${esc(p.name)}" class="w-12 h-12 rounded-xl object-cover shrink-0">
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
                                            <button type="button" data-click="adjustStock" data-arg="${p.id}" data-arg2="-5" class="w-6 h-6 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-bold">-5</button>
                                            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${stockCls}">${p.stock}</span>
                                            <button type="button" data-click="adjustStock" data-arg="${p.id}" data-arg2="5" class="w-6 h-6 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-bold">+5</button>
                                        </div>
                                    </td>
                                    <td class="py-3 pl-3 text-right whitespace-nowrap space-x-1.5">
                                        <button type="button" data-click="openProductModal" data-arg="${p.id}" class="px-3 py-1 rounded-full text-xs font-semibold border border-stone-300 dark:border-stone-700 hover:border-amber-500">Edit</button>
                                        <button type="button" data-click="deleteProduct" data-arg="${p.id}" class="px-3 py-1 rounded-full text-xs font-semibold border border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">Delete</button>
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
                    <button type="button" data-click="openCategoryModal" class="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">+ Add Category</button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    ${state.db.categories.map(c => {
                        const count = state.db.products.filter(p => p.category_id === c.id).length;
                        return `
                        <div class="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 flex items-start justify-between gap-3">
                            <div>
                                <div class="font-bold text-base">${esc(c.name)} <span class="text-xs font-normal text-stone-400">(${count} items)</span></div>
                                <p class="text-xs text-stone-500 mt-1">${esc(c.description)}</p>
                            </div>
                            <div class="flex gap-1.5 shrink-0">
                                <button type="button" data-click="openCategoryModal" data-arg="${c.id}" class="px-3 py-1 rounded-full text-xs border border-stone-300 dark:border-stone-700">Edit</button>
                                <button type="button" data-click="deleteCategory" data-arg="${c.id}" class="px-3 py-1 rounded-full text-xs border border-red-300 text-red-600">Delete</button>
                            </div>
                        </div>`;
                    }).join('')}
                </div>`;
        }

        if (state.adminTab === 'customers') {
            return `
                <div class="flex items-center justify-between mb-4">
                    <h3 class="font-bold text-lg">Registered Customers (${state.db.customers.length})</h3>
                    <button type="button" data-click="openCustomerModal" class="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold">+ Add Customer</button>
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
                                    <td class="py-3 text-right space-x-1.5 whitespace-nowrap">
                                        <button type="button" data-click="openCustomerModal" data-arg="${c.id}" class="px-3 py-1 rounded-full text-xs border border-stone-300 dark:border-stone-700">Edit</button>
                                        <button type="button" data-click="deleteCustomer" data-arg="${c.id}" class="px-3 py-1 rounded-full text-xs border border-red-300 text-red-600">Delete</button>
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
                <button type="button" data-click="setView" data-arg="pos" class="px-4 py-2 rounded-full bg-amber-600 text-white text-xs font-semibold">+ Create POS Order</button>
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
                                    <select aria-label="Order status for ${esc(o.order_no)}" data-change="setOrderStatus" data-arg="${o.id}"
                                            class="px-2.5 py-1 rounded-xl text-xs font-semibold bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                                        ${['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'].map(st => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                                    </select>
                                </td>
                                <td class="py-3 text-right font-bold">${fmtUSD(totals.grand)}</td>
                                <td class="py-3 text-right space-x-1.5 whitespace-nowrap">
                                    <button type="button" data-click="openReceipt" data-arg="${o.id}" class="px-3 py-1 rounded-full text-xs border border-stone-300 dark:border-stone-700">Receipt</button>
                                    <button type="button" data-click="deleteOrder" data-arg="${o.id}" class="px-3 py-1 rounded-full text-xs border border-red-300 text-red-600">Delete</button>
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
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Store Management · Overview</span>
                <h2 class="font-serif-display text-2xl sm:text-3xl font-bold">Admin Studio &amp; Analytics</h2>
            </div>
            <button type="button" data-click="resetDemo" class="w-full sm:w-auto px-4 py-2.5 rounded-full text-xs font-semibold border border-stone-300 dark:border-stone-700 hover:border-amber-500">
                ↺ Reset Demo Dataset
            </button>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <div class="p-4 sm:p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-[11px] sm:text-xs uppercase font-semibold text-stone-400">Gross Revenue</div>
                <div class="text-xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">${fmtUSD(grossRevenue)}</div>
                <div class="text-[11px] text-stone-500 mt-1">USD · Incl. 8% tax</div>
            </div>
            <div class="p-4 sm:p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-[11px] sm:text-xs uppercase font-semibold text-stone-400">Total Orders</div>
                <div class="text-xl sm:text-3xl font-bold mt-1">${state.db.orders.length}</div>
                <div class="text-[11px] text-emerald-600 mt-1">${activeOrders.length} active / completed</div>
            </div>
            <div class="p-4 sm:p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-[11px] sm:text-xs uppercase font-semibold text-stone-400">Avg. Order</div>
                <div class="text-xl sm:text-3xl font-bold mt-1">${fmtUSD(avgTicket)}</div>
                <div class="text-[11px] text-stone-500 mt-1">${state.db.customers.length} customers</div>
            </div>
            <div class="p-4 sm:p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <div class="text-[11px] sm:text-xs uppercase font-semibold text-stone-400">Inventory</div>
                <div class="text-xl sm:text-3xl font-bold ${lowStock.length ? 'text-red-500' : 'text-emerald-500'} mt-1">${lowStock.length} Low</div>
                <div class="text-[11px] text-stone-500 mt-1">${state.db.products.length} catalog SKUs</div>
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
                    return `<button type="button" data-click="setAdminTab" data-arg="${t.id}" class="px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${cls}">${t.label}</button>`;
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

    // ---------------- MODALS & DRAWERS ----------------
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
                <img src="${esc(safeImageUrl(p.image_url))}" alt="${esc(p.name)}" class="w-full h-full object-cover">
                <button type="button" aria-label="Close customizer" data-click="closeCustomizer" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white font-bold">✕</button>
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
                            return `<button type="button" data-click="updateCustomizerField" data-arg="size" data-arg2="${o.v}" class="py-2.5 px-3 rounded-xl text-xs font-semibold border ${cls}">${o.l}</button>`;
                        }).join('')}
                    </div>
                </div>
                <div>
                    <div class="block text-xs font-bold uppercase text-stone-500 mb-2">Milk Choice</div>
                    <div class="grid grid-cols-2 gap-2">
                        ${['Whole Milk', 'Oat Milk', 'Almond Milk', 'Skim Milk'].map(m => {
                            const cls = c.milk === m ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent' : 'border-stone-200 dark:border-stone-700';
                            const extra = (m === 'Oat Milk' || m === 'Almond Milk') ? ' (+$0.75)' : '';
                            return `<button type="button" data-click="updateCustomizerField" data-arg="milk" data-arg2="${m}" class="py-2 px-3 rounded-xl text-xs font-semibold border ${cls}">${m}${extra}</button>`;
                        }).join('')}
                    </div>
                </div>
                <div>
                    <div class="block text-xs font-bold uppercase text-stone-500 mb-2">Sweetness Level</div>
                    <div class="grid grid-cols-3 gap-2">
                        ${['100% Regular', '70% Less Sweet', '0% Unsweetened'].map(s => {
                            const cls = c.sweetness === s ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent' : 'border-stone-200 dark:border-stone-700';
                            return `<button type="button" data-click="updateCustomizerField" data-arg="sweetness" data-arg2="${s}" class="py-2 px-2 rounded-xl text-[11px] font-semibold border ${cls}">${s}</button>`;
                        }).join('')}
                    </div>
                </div>` : `
                <div>
                    <div class="block text-xs font-bold uppercase text-stone-500 mb-2">Preparation</div>
                    <div class="grid grid-cols-2 gap-2">
                        ${['Warmed', 'Room Temp'].map(s => {
                            const cls = c.size === s ? 'bg-stone-900 dark:bg-amber-600 text-white border-transparent' : 'border-stone-200 dark:border-stone-700';
                            return `<button type="button" data-click="updateCustomizerField" data-arg="size" data-arg2="${s}" class="py-2.5 rounded-xl text-xs font-semibold border ${cls}">${s}</button>`;
                        }).join('')}
                    </div>
                </div>`}

                <div>
                    <input type="text" aria-label="Optional barista note" placeholder="Optional barista note (e.g. extra hot, cinnamon dust)..."
                           value="${esc(c.note)}" data-input="updateCustomizerField" data-arg="note"
                           class="w-full px-3.5 py-2.5 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                </div>

                <div class="flex items-center justify-between gap-3 pt-2">
                    <div class="flex items-center gap-2 border border-stone-200 dark:border-stone-700 rounded-xl px-2 py-1.5">
                        <button type="button" data-click="stepCustomizerQty" data-arg="-1" class="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-800 font-bold">-</button>
                        <span class="w-6 text-center font-bold text-sm">${c.qty}</span>
                        <button type="button" data-click="stepCustomizerQty" data-arg="1" class="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-800 font-bold">+</button>
                    </div>
                    <button type="button" data-click="confirmCustomizerAdd" class="flex-1 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-lg transition">
                        Add to Cart · ${fmtUSD(total)}
                    </button>
                </div>
            </div>`;
    }

    function renderCartCustomerFields(prefillName, prefillEmail, prefillPhone) {
        if (state.cartMeta.customerMode === 'new') {
            return `
                <div class="space-y-2">
                    <input id="guestNameInput" aria-label="Your Name" type="text" value="${esc(prefillName)}" placeholder="Your Name * (e.g. Jordan Lee)" class="w-full px-3 py-2.5 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <div class="grid grid-cols-2 gap-2">
                        <input id="guestEmailInput" aria-label="Email Address" type="email" value="${esc(prefillEmail)}" placeholder="Email (optional)" class="w-full px-3 py-2.5 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                        <input id="guestPhoneInput" aria-label="Phone Number" type="text" value="${esc(prefillPhone)}" placeholder="Phone (optional)" class="w-full px-3 py-2.5 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    </div>
                </div>`;
        }
        const optionsHtml = state.db.customers.map(c => {
            const sel = Number(state.cartMeta.customerId) === Number(c.id) ? 'selected' : '';
            return `<option value="${c.id}" ${sel}>${esc(c.name)} (${esc(c.email)})</option>`;
        }).join('');
        return `
            <select aria-label="Select sample customer" data-change="setCartMeta" data-arg="customerId"
                    class="w-full px-3 py-2.5 rounded-xl text-xs bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                ${optionsHtml}
            </select>`;
    }

    function renderCartCheckoutSection(prefillName, prefillEmail, prefillPhone) {
        const isNewMode = state.cartMeta.customerMode === 'new';
        const nextMode = isNewMode ? 'existing' : 'new';
        const toggleLabel = isNewMode ? 'Or pick sample customer' : '+ Type my own name';
        const typeButtons = ['Dine-In', 'Takeaway'].map(t => {
            const cls = state.cartMeta.type === t ? 'bg-amber-600 text-white border-amber-600' : 'border-stone-200 dark:border-stone-700';
            return `<button type="button" data-click="setCartMeta" data-arg="type" data-arg2="${t}" class="py-2 rounded-xl text-xs font-semibold border ${cls}">${t}</button>`;
        }).join('');

        return `
            <div class="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
                <div class="flex gap-2">
                    <input id="promoInput" aria-label="Promo code" type="text" placeholder="Promo code (EMBER10 / BREW15)" value="${esc(state.cartMeta.promoCode)}"
                           class="flex-1 min-w-0 px-3 py-2 rounded-xl text-xs uppercase bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <button type="button" data-click="applyPromo" class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-900 dark:bg-stone-700 text-white shrink-0">Apply</button>
                </div>

                <div class="grid grid-cols-2 gap-2">${typeButtons}</div>

                <div>
                    <div class="flex items-center justify-between text-xs font-semibold mb-1.5">
                        <span>Name for This Order</span>
                        <button type="button" data-click="setCartMeta" data-arg="customerMode" data-arg2="${nextMode}" class="text-amber-600 underline">
                            ${toggleLabel}
                        </button>
                    </div>
                    ${renderCartCustomerFields(prefillName, prefillEmail, prefillPhone)}
                </div>
            </div>`;
    }

    function renderCartSummaryFooter(subtotal, discount, tax, grand) {
        const discountRow = discount > 0
            ? `<div class="flex justify-between text-emerald-600 font-medium"><span>Promo (${esc(state.cartMeta.promoCode)})</span><span>- ${fmtUSD(discount)}</span></div>`
            : '';
        return `
            <div class="p-5 border-t border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900 space-y-1.5 text-xs">
                <div class="flex justify-between text-stone-500"><span>Subtotal</span><span>${fmtUSD(subtotal)}</span></div>
                ${discountRow}
                <div class="flex justify-between text-stone-500"><span>Tax (8%)</span><span>${fmtUSD(tax)}</span></div>
                <div class="flex justify-between text-base font-bold pt-1.5 border-t border-stone-200 dark:border-stone-800">
                    <span>Grand Total (USD)</span><span class="text-amber-600 dark:text-amber-400">${fmtUSD(grand)}</span>
                </div>
                <button type="button" data-click="submitStoreCheckout" class="w-full mt-3 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-lg transition">
                    Place Order &rarr; Send to Cashier · ${fmtUSD(grand)}
                </button>
            </div>`;
    }

    function renderCartDrawer() {
        const subtotal = state.cart.reduce((s, i) => s + i.unit_price * i.quantity, 0);
        const discount = computePromoDiscount(subtotal, state.cartMeta.appliedPromo);
        const taxable = Math.max(0, subtotal - discount);
        const tax = taxable * 0.08;
        const grand = taxable + tax;

        const isCust = state.session.role === 'customer';
        const prefillName = state.cartMeta.guestName || (isCust ? state.session.name : '');
        const prefillEmail = state.cartMeta.guestEmail || (isCust ? state.session.email : '');
        const prefillPhone = state.cartMeta.guestPhone || (isCust ? state.session.phone : '');
        const hasItems = state.cart.length > 0;
        const cartItemsHtml = hasItems ? state.cart.map((item, idx) => `
            <div class="flex gap-3 p-3 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/60 dark:border-stone-800">
                <img src="${esc(safeImageUrl(item.image_url))}" alt="${esc(item.name)}" class="w-14 h-14 rounded-xl object-cover shrink-0">
                <div class="flex-1 min-w-0">
                    <div class="font-bold text-sm truncate">${esc(item.name)}</div>
                    <div class="text-[11px] text-stone-500 mb-2">${esc(item.options)}</div>
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-1.5">
                            <button type="button" data-click="stepCartItem" data-arg="${idx}" data-arg2="-1" class="w-6 h-6 rounded-lg bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 text-xs font-bold">-</button>
                            <span class="text-xs font-bold w-5 text-center">${item.quantity}</span>
                            <button type="button" data-click="stepCartItem" data-arg="${idx}" data-arg2="1" class="w-6 h-6 rounded-lg bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 text-xs font-bold">+</button>
                        </div>
                        <span class="font-bold text-xs text-amber-600 dark:text-amber-400">${fmtUSD(item.unit_price * item.quantity)}</span>
                    </div>
                </div>
            </div>
        `).join('') : `<div class="py-16 text-center text-sm text-stone-400">Your cart is empty. Add specialty coffee or pastries from the menu!</div>`;

        const checkoutHtml = hasItems ? renderCartCheckoutSection(prefillName, prefillEmail, prefillPhone) : '';
        const footerHtml = hasItems ? renderCartSummaryFooter(subtotal, discount, tax, grand) : '';

        document.getElementById('cartDrawerBody').innerHTML = `
            <div class="flex items-center justify-between p-5 border-b border-stone-200 dark:border-stone-800">
                <div>
                    <h3 class="font-serif-display text-xl font-bold">Your Order Cart</h3>
                    <p class="text-xs text-stone-500">${state.cart.reduce((s, i) => s + i.quantity, 0)} item(s) selected</p>
                </div>
                <button type="button" aria-label="Close cart" data-click="toggleCart" data-arg="false" class="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 font-bold">✕</button>
            </div>

            <div class="flex-1 overflow-y-auto p-5 space-y-4">
                ${cartItemsHtml}
                ${checkoutHtml}
            </div>

            ${footerHtml}
        `;
    }

    function renderReceiptStepControl(orderId, staffCanAdvance, currentIdx, lastIdx) {
        if (staffCanAdvance && currentIdx < lastIdx) {
            return `<button type="button" data-click="advanceOrderStatus" data-arg="${orderId}" class="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] shrink-0">Advance Step &rarr;</button>`;
        }
        if (currentIdx === lastIdx) {
            return `<span class="text-emerald-600">Served ✓</span>`;
        }
        return `<span class="text-[11px] text-stone-500 shrink-0">In Progress</span>`;
    }

    function renderReceiptModal(order) {
        const cust = getCustomer(order.customer_id);
        const totals = calcOrderTotals(order);
        const steps = ['Pending', 'Preparing', 'Ready', 'Completed'];
        const currentIdx = steps.indexOf(order.status);
        const staffCanAdvance = isStaff(state.session.role);
        const stepActionHtml = renderReceiptStepControl(order.id, staffCanAdvance, currentIdx, steps.length - 1);

        document.getElementById('receiptModalBody').innerHTML = `
            <div id="printableReceiptArea" class="p-6 space-y-5">
                <div class="flex items-start justify-between">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Ember &amp; Brew Official Ticket</span>
                        <h3 class="font-serif-display text-2xl font-bold">${esc(order.order_no)}</h3>
                        <p class="text-xs text-stone-500">${esc(order.order_date)} · ${esc(order.type || 'Dine-In')} · Paid via ${esc(order.payment || 'Card')}</p>
                    </div>
                    <button type="button" aria-label="Close receipt" data-click="closeReceipt" class="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 font-bold print:hidden">✕</button>
                </div>

                ${order.status === 'Cancelled' ? `<div class="p-3 rounded-xl bg-red-500/15 text-red-600 text-xs font-bold text-center">Order Cancelled</div>` : `
                <div class="p-4 rounded-2xl bg-stone-100 dark:bg-stone-800/80 print:hidden">
                    <div class="flex items-center justify-between gap-2 text-xs font-semibold mb-2">
                        <span>Live Kitchen Status: <strong class="text-amber-600 dark:text-amber-400">${esc(order.status)}</strong></span>
                        ${stepActionHtml}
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
                    ${staffCanAdvance ? `<div><strong>Contact:</strong> ${esc(cust.email)} · ${esc(cust.phone)}</div>` : ''}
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
                    <button type="button" data-click="printPage" class="flex-1 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Print Receipt</button>
                    <button type="button" data-click="closeReceipt" class="flex-1 py-2.5 rounded-xl bg-stone-900 dark:bg-amber-600 text-white text-xs font-semibold">Done</button>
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
                <form data-submit="saveProductForm" class="space-y-3 text-xs sm:text-sm">
                    <div class="flex items-center gap-3 p-2.5 rounded-2xl bg-stone-50 dark:bg-stone-800">
                        <img id="modalImgPreview" src="${esc(safeImageUrl(p.image_url))}" alt="Preview" class="w-16 h-16 rounded-xl object-cover">
                        <div class="text-xs text-stone-500">Paste any Unsplash or HTTPS image URL below to preview live.</div>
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
                           data-input="previewModalImg"
                           class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <textarea name="description" aria-label="Description" rows="2" placeholder="Flavor notes & description..." class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">${esc(p.description || '')}</textarea>
                    <label class="flex items-center gap-2 text-xs">
                        <input type="checkbox" name="customizableDrink" ${p.customizableDrink ? 'checked' : ''} class="accent-amber-600">
                        <span>Enable beverage size, milk &amp; sweetness customizer</span>
                    </label>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" data-click="closeCrudModal" class="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Cancel</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold">Save Item</button>
                    </div>
                </form>`;
        } else if (type === 'category') {
            const c = state.editingCategory;
            body.innerHTML = `
                <h3 class="font-serif-display text-xl font-bold mb-4">${c.id ? 'Edit Category' : 'Add Category'}</h3>
                <form data-submit="saveCategoryForm" class="space-y-3 text-sm">
                    <input name="name" aria-label="Category Name" placeholder="Category Name *" value="${esc(c.name)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <textarea name="description" aria-label="Category Description" rows="3" placeholder="Category description *" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">${esc(c.description)}</textarea>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" data-click="closeCrudModal" class="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Cancel</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold">Save Category</button>
                    </div>
                </form>`;
        } else {
            const c = state.editingCustomer;
            body.innerHTML = `
                <h3 class="font-serif-display text-xl font-bold mb-4">${c.id ? 'Edit Customer' : 'Register Customer'}</h3>
                <form data-submit="saveCustomerForm" class="space-y-3 text-sm">
                    <input name="name" aria-label="Customer Full Name" placeholder="Full Name *" value="${esc(c.name)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <input name="email" aria-label="Customer Email" type="email" placeholder="Email Address *" value="${esc(c.email)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <input name="phone" aria-label="Customer Phone" placeholder="Phone Number *" value="${esc(c.phone)}" required class="w-full px-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" data-click="closeCrudModal" class="px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold">Cancel</button>
                        <button type="submit" class="px-5 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold">Save Customer</button>
                    </div>
                </form>`;
        }
    }

    function renderMain() {
        const root = document.getElementById('appMainRoot');
        if (!root) return;
        if (!canAccessView(state.session.role, state.view)) {
            state.view = 'storefront';
        }
        if (state.view === 'storefront') root.innerHTML = renderStorefrontView();
        else if (state.view === 'my-orders') root.innerHTML = renderMyOrdersView();
        else if (state.view === 'pos') root.innerHTML = renderPosView();
        else if (state.view === 'kitchen') root.innerHTML = renderKitchenView();
        else root.innerHTML = renderAdminView();

        if (state.view === 'admin') {
            setTimeout(renderCharts, 40);
        }
    }

    function renderAll() {
        applyTheme();
        renderHeader();
        renderMain();
    }

    function parseScalar(val) {
        if (val === undefined) return undefined;
        if (val === 'true') return true;
        if (val === 'false') return false;
        if (/^-?\d+$/.test(val)) return Number.parseInt(val, 10);
        return val;
    }

    function dispatchClick(el) {
        const fn = el.dataset.click;
        if (fn === 'printPage') {
            globalThis.print();
            return;
        }
        if (typeof globalThis.EB[fn] !== 'function') return;
        const hasArg1 = el.dataset.arg !== undefined;
        const hasArg2 = el.dataset.arg2 !== undefined;
        if (hasArg2) {
            globalThis.EB[fn](parseScalar(el.dataset.arg), parseScalar(el.dataset.arg2));
        } else if (hasArg1) {
            globalThis.EB[fn](parseScalar(el.dataset.arg));
        } else {
            globalThis.EB[fn]();
        }
    }

    function dispatchFieldEvent(fn, el) {
        if (fn === 'previewModalImg') {
            const img = document.getElementById('modalImgPreview');
            if (img && el.value) img.src = safeImageUrl(el.value);
            return;
        }
        if (typeof globalThis.EB[fn] !== 'function') return;
        const value = el.dataset.bool === '1' ? Boolean(el.checked) : el.value;
        if (el.dataset.arg !== undefined) {
            globalThis.EB[fn](parseScalar(el.dataset.arg), value);
        } else {
            globalThis.EB[fn](value);
        }
    }

    function bindDelegatedEvents() {
        document.addEventListener('click', (event) => {
            const target = event.target?.closest?.('[data-click]');
            if (target) dispatchClick(target);
        });
        document.addEventListener('input', (event) => {
            const target = event.target?.closest?.('[data-input]');
            if (target) dispatchFieldEvent(target.dataset.input, target);
        });
        document.addEventListener('change', (event) => {
            const target = event.target?.closest?.('[data-change]');
            if (target) dispatchFieldEvent(target.dataset.change, target);
        });
        document.addEventListener('submit', (event) => {
            const target = event.target?.closest?.('[data-submit]');
            if (!target) return;
            const fn = target.dataset.submit;
            if (typeof globalThis.EB[fn] === 'function') {
                globalThis.EB[fn](event);
            }
        });
    }

    const PWA_DISMISS_KEY = 'ember_brew_pwa_dismissed_v1';
    const pwaState = {
        deferredPrompt: null,
        installed: false,
        isIos: /iphone|ipad|ipod/i.test(globalThis.navigator?.userAgent || '')
    };

    function isStandaloneMode() {
        return Boolean(
            globalThis.matchMedia?.('(display-mode: standalone)').matches
            || globalThis.navigator?.standalone === true
        );
    }

    function updatePwaInstallBanner() {
        const banner = document.getElementById('pwaInstallBanner');
        if (!banner) return;
        const dismissed = sessionStorage.getItem(PWA_DISMISS_KEY) === '1';
        const standalone = isStandaloneMode() || pwaState.installed;
        const canOfferInstall = !standalone && !dismissed && (Boolean(pwaState.deferredPrompt) || pwaState.isIos);
        banner.classList.toggle('hidden', !canOfferInstall);

        const sub = document.getElementById('pwaInstallSubtitle');
        if (sub && pwaState.isIos && !pwaState.deferredPrompt) {
            sub.textContent = 'Tap Share then "Add to Home Screen" for full-screen café ordering.';
        }
    }

    function initPwa() {
        pwaState.installed = isStandaloneMode();

        globalThis.addEventListener('beforeinstallprompt', (event) => {
            event.preventDefault();
            pwaState.deferredPrompt = event;
            updatePwaInstallBanner();
            renderHeader();
        });

        globalThis.addEventListener('appinstalled', () => {
            pwaState.deferredPrompt = null;
            pwaState.installed = true;
            updatePwaInstallBanner();
            renderHeader();
            toast('Ember & Brew installed on your device!');
        });

        globalThis.addEventListener('offline', () => {
            toast('You are offline — browsing cached Ember & Brew menu.', 'info');
        });

        globalThis.addEventListener('online', () => {
            toast('Back online!', 'success');
        });

        const swSupported = 'serviceWorker' in globalThis.navigator;
        const secureOrigin = globalThis.location.protocol === 'https:'
            || globalThis.location.hostname === 'localhost'
            || globalThis.location.hostname === '127.0.0.1';
        if (swSupported && secureOrigin) {
            globalThis.navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
        }

        updatePwaInstallBanner();
    }

    globalThis.EB.promptInstallApp = async function () {
        if (pwaState.deferredPrompt) {
            pwaState.deferredPrompt.prompt();
            const choice = await pwaState.deferredPrompt.userChoice;
            if (choice?.outcome === 'accepted') {
                pwaState.deferredPrompt = null;
                updatePwaInstallBanner();
                toast('Installing Ember & Brew... Check your home screen or app drawer in a few seconds!', 'info');
            }
            return;
        }
        if (pwaState.isIos) {
            toast('In Safari, tap the Share button then "Add to Home Screen".', 'info');
            return;
        }
        toast('Use your browser menu to Add to Home Screen.', 'info');
    };

    globalThis.EB.dismissInstallBanner = function () {
        sessionStorage.setItem(PWA_DISMISS_KEY, '1');
        updatePwaInstallBanner();
    };

    document.addEventListener('DOMContentLoaded', () => {
        bindDelegatedEvents();
        initPwa();
        renderAll();
    });
})();
