/**
 * RoboShop Main Application
 * Wires UI events, loads products, manages the auth modal and the cart badge.
 */
(function (global) {
    'use strict';

    const API = global.ROBOSHOP_API;
    const AUTH = global.ROBOSHOP_AUTH;
    const CART = global.ROBOSHOP_CART;
    const UTILS = global.MAXIFY_UTILS;
    const PRODUCTS = global.MAXIFY_PRODUCTS;

    /**
     * Render a list of products into the product grid.
     * @param {Array<object>} products
     */
    function renderProducts(products) {
        const list = document.getElementById('productList');
        if (!list) return;

        if (!products || products.length === 0) {
            list.innerHTML = '<div class="loading">No products available right now.</div>';
            return;
        }

        list.innerHTML = products.map((p) => `
            <article class="product-card" data-id="${p.id || p._id || ''}">
                <div class="product-image" aria-hidden="true">&#128722;</div>
                <div class="product-info">
                    <h3 class="product-name">${escapeHtml(p.name || 'Untitled product')}</h3>
                    <p class="product-price">${UTILS ? UTILS.formatRupee(p.price) : '₹' + Number(p.price || 0).toLocaleString('en-IN')}</p>
                    <p class="product-description">${escapeHtml(p.description || '')}</p>
                    <button class="btn btn-primary btn-block" data-action="add-to-cart"
                        data-id="${p.id || p._id || ''}"
                        data-name="${escapeHtml(p.name || '')}"
                        data-price="${p.price || 0}">
                        Add to Bag
                    </button>
                </div>
            </article>
        `).join('');
    }

    /**
     * Load products from the catalogue service.
     */
    async function loadProducts() {
        try {
            const data = await API.catalogue.list();
            const products = Array.isArray(data) ? data : (data.products || data.data || []);
            renderProducts(products);
        } catch (err) {
            const list = document.getElementById('productList');
            if (list) {
                list.innerHTML = `<div class="loading">Unable to load products: ${escapeHtml(err.message)}</div>`;
            }
        }
    }

    /**
     * Refresh the cart count badge in the header.
     */
    async function refreshCartBadge() {
        try {
            const count = await CART.itemCount();
            const el = document.getElementById('cartCount');
            if (el) el.textContent = String(count);
        } catch (_) { /* ignore */ }
    }

    /**
     * Open the auth modal in either 'login' or 'register' mode.
     * @param {'login'|'register'} mode
     */
    function openAuthModal(mode) {
        const modal = document.getElementById('authModal');
        const title = document.getElementById('modalTitle');
        const emailField = document.getElementById('email');
        if (!modal || !title || !emailField) return;

        title.textContent = mode === 'login' ? 'Login' : 'Register';
        emailField.style.display = mode === 'login' ? 'none' : 'block';
        emailField.required = mode !== 'login';
        modal.dataset.mode = mode;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
    }

    /**
     * Close the auth modal.
     */
    function closeAuthModal() {
        const modal = document.getElementById('authModal');
        if (!modal) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }

    /**
     * Handle the auth form submission.
     * @param {Event} event
     */
    async function handleAuthSubmit(event) {
        event.preventDefault();
        const modal = document.getElementById('authModal');
        const mode = modal ? modal.dataset.mode : 'login';

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const email = document.getElementById('email').value.trim();

        try {
            if (mode === 'register') {
                await AUTH.register({ username, email, password });
            } else {
                await AUTH.login({ username, password });
            }
            closeAuthModal();
            await refreshCartBadge();
        } catch (err) {
            alert(`${mode === 'login' ? 'Login' : 'Registration'} failed: ${err.message}`);
        }
    }

    /**
     * Escape HTML special characters to prevent XSS.
     * @param {string} value
     * @returns {string}
     */
    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Bind all DOM event listeners.
     */
    function bindEvents() {
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        const modalClose = document.getElementById('modalClose');
        const authForm = document.getElementById('authForm');
        const productList = document.getElementById('productList');
        const productGrid = document.querySelector('.product-grid');
        const collectionsRoot = document.getElementById('collectionsRoot');
        const maxDeals = document.getElementById('maxDeals');
        const miniDeals = document.getElementById('miniDeals');
        const cartBtn = document.getElementById('cartBtn');

        if (loginBtn) loginBtn.addEventListener('click', () => openAuthModal('login'));
        if (registerBtn && !AUTH.isAuthenticated()) {
            registerBtn.addEventListener('click', () => openAuthModal('register'));
        }
        if (modalClose) modalClose.addEventListener('click', closeAuthModal);
        if (authForm) authForm.addEventListener('submit', handleAuthSubmit);
        if (cartBtn) cartBtn.addEventListener('click', () => { window.location.href = 'cart.html'; });
        if (maxDeals) maxDeals.addEventListener('click', () => { window.location.href = 'max-deals.html'; });
        if (miniDeals) miniDeals.addEventListener('click', () => { window.location.href = 'mini-deals.html'; });

        const cartHandler = async (event) => {
            const btn = event.target.closest('[data-action="add-to-cart"]');
            if (!btn) return;
            try {
                await CART.addItem({
                    productId: btn.dataset.id,
                    name: btn.dataset.name,
                    price: Number(btn.dataset.price),
                    quantity: 1
                });
                await refreshCartBadge();
                btn.textContent = 'Added';
                setTimeout(() => { btn.textContent = 'Add to Bag'; }, 1500);
            } catch (err) {
                alert(`Could not add to bag: ${err.message}`);
            }
        };

        if (productList) productList.addEventListener('click', cartHandler);
        if (productGrid) productGrid.addEventListener('click', cartHandler);
        if (collectionsRoot && PRODUCTS) {
            PRODUCTS.bindAddToCart(collectionsRoot);
        }
    }

    function renderCollections() {
        const root = document.getElementById('collectionsRoot');
        if (!root || !PRODUCTS) return;

        const slugs = [
            'max-deals', 'mini-deals', 'maxify-select', 'new-arrivals',
            'limited-edition', 'editors-picks', 'trending', 'best-sellers',
            'just-for-you', 'exclusive-drops', 'weekend-edit', 'premium-picks',
            'under-999', 'under-1999', 'daily-essentials', 'seasonal',
            'member-exclusives', 'last-chance', 'coming-soon'
        ];

        root.innerHTML = slugs.map((slug) => PRODUCTS.renderCollectionSection(slug, { limit: 4 })).join('');
        PRODUCTS.bindAddToCart(root);
    }

    function renderStaticProducts() {
        const grid = document.querySelector('#products .product-grid');
        if (!grid || !PRODUCTS) return;
        grid.innerHTML = PRODUCTS.PRODUCTS.slice(0, 8).map((p) => PRODUCTS.renderProductCard(p)).join('');
        PRODUCTS.bindAddToCart(grid);
    }

    document.addEventListener('DOMContentLoaded', function () {
        bindEvents();
        if (UTILS) UTILS.bindHeaderActions();
        renderStaticProducts();
        renderCollections();
        loadProducts();
        refreshCartBadge();
    });
})(window);
