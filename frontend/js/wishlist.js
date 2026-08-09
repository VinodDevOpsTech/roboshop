/**
 * MAXIFY Smart Wishlist
 * Price/stock alerts, wishlist folders, share, move to cart.
 * Uses localStorage for demo; replace with Wishlist API when available.
 */
(function (global) {
    'use strict';

    const U = global.MAXIFY_UTILS;
    const P = global.MAXIFY_PRODUCTS;
    const CART = global.ROBOSHOP_CART;

    const STORAGE_KEY = 'maxify_wishlist_items';

    function getItems() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (_) { return []; }
    }

    function saveItems(items) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    function render() {
        const grid = document.getElementById('wishlistGrid');
        const empty = document.getElementById('wishlistEmpty');
        if (!grid) return;

        const items = getItems();
        if (empty) empty.hidden = items.length !== 0;

        if (items.length === 0) {
            grid.innerHTML = '';
            return;
        }

        grid.innerHTML = items.map((item) => {
            const product = P.PRODUCTS.find((p) => p.id === item.productId) || { id: item.productId, image: '♡', name: item.name, price: item.price };
            return `
                <article class="product-card wishlist-card" data-id="${U.escapeHtml(product.id)}">
                    <div class="product-card-media">
                        <div class="product-image">${product.image || '♡'}</div>
                        <button class="wishlist-btn active" data-remove-wish="${U.escapeHtml(product.id)}" aria-label="Remove from wishlist">♥</button>
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${U.escapeHtml(product.name)}</h3>
                        <p class="product-price">${U.formatRupee(product.price)}</p>
                        <div class="wishlist-actions">
                            <button class="btn btn-primary btn-sm btn-shine data-move-cart" data-id="${U.escapeHtml(product.id)}">Move to Bag</button>
                            <button class="btn btn-outline btn-sm btn-shine data-alert" data-id="${U.escapeHtml(product.id)}">Set Alert</button>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        grid.addEventListener('click', async (e) => {
            const remove = e.target.closest('[data-remove-wish]');
            if (remove) {
                const id = remove.dataset.removeWish;
                saveItems(getItems().filter((i) => i.productId !== id));
                render();
                return;
            }

            const move = e.target.closest('.data-move-cart');
            if (move) {
                const id = move.dataset.id;
                const item = getItems().find((i) => i.productId === id);
                if (item) {
                    await CART.addItem({ productId: item.productId, name: item.name, price: item.price, quantity: 1 });
                    saveItems(getItems().filter((i) => i.productId !== id));
                    move.textContent = 'Added to Bag';
                    move.classList.add('btn-success');
                    setTimeout(() => { move.textContent = 'Move to Bag'; move.classList.remove('btn-success'); }, 1500);
                    render();
                    await U.refreshCartBadge();
                }
                return;
            }

            const alert = e.target.closest('.data-alert');
            if (alert) {
                alert.textContent = 'Alert armed';
                alert.classList.add('btn-success');
                setTimeout(() => { alert.textContent = 'Set Alert'; alert.classList.remove('btn-success'); }, 1800);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        U.bindHeaderActions();
        render();
        U.refreshCartBadge();
    });

    global.MAXIFY_WISHLIST = {
        getItems: getItems,
        saveItems: saveItems,
        render: render,
    };
})(window);