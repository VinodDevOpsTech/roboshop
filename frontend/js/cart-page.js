/**
 * MAXIFY Cart page
 */
(function (global) {
    'use strict';

    const CART = global.ROBOSHOP_CART;
    const CHECKOUT = global.MAXIFY_CHECKOUT;
    const UTILS = global.MAXIFY_UTILS;

    async function renderCart() {
        const container = document.getElementById('cartItems');
        const empty = document.getElementById('cartEmpty');
        const content = document.getElementById('cartContent');
        if (!container) return;

        const cart = await CART.get();
        const items = cart.items || [];

        if (items.length === 0) {
            if (empty) empty.style.display = 'block';
            if (content) content.style.display = 'none';
            return;
        }

        if (empty) empty.style.display = 'none';
        if (content) content.style.display = 'block';

        container.innerHTML = items.map((item) => `
            <div class="cart-item" data-id="${UTILS.escapeHtml(item.productId)}">
                <div class="cart-item-image">${getEmoji(item.name)}</div>
                <div class="cart-item-details">
                    <h3>${UTILS.escapeHtml(item.name)}</h3>
                    <p class="cart-item-price">${UTILS.formatRupee(item.price)}</p>
                    <div class="cart-item-qty">
                        <button class="qty-btn" data-action="decrease" aria-label="Decrease quantity">−</button>
                        <span>${item.quantity || 1}</span>
                        <button class="qty-btn" data-action="increase" aria-label="Increase quantity">+</button>
                    </div>
                </div>
                <div class="cart-item-total">
                    <p>${UTILS.formatRupee((item.price || 0) * (item.quantity || 1))}</p>
                    <button class="cart-remove" data-action="remove" aria-label="Remove item">Remove</button>
                </div>
            </div>
        `).join('');

        const summary = CHECKOUT.calculateSummary(items);
        renderSummary(summary);
        CHECKOUT.saveOrderSummary(summary);
    }

    function getEmoji(name) {
        const PRODUCTS = global.MAXIFY_PRODUCTS;
        if (PRODUCTS) {
            const p = PRODUCTS.PRODUCTS.find((x) => x.name === name);
            if (p) return p.image;
        }
        return '🛍️';
    }

    function renderSummary(summary) {
        const el = document.getElementById('cartSummary');
        if (!el) return;
        el.innerHTML = `
            <div class="summary-row"><span>Subtotal</span><span>${UTILS.formatRupee(summary.subtotal)}</span></div>
            <div class="summary-row"><span>Delivery</span><span>${summary.delivery === 0 ? 'Free' : UTILS.formatRupee(summary.delivery)}</span></div>
            <div class="summary-row"><span>Taxes (est.)</span><span>${UTILS.formatRupee(summary.tax)}</span></div>
            <div class="summary-row summary-total"><span>Total</span><span>${UTILS.formatRupee(summary.total)}</span></div>
        `;
    }

    function bindEvents() {
        const container = document.getElementById('cartItems');
        if (container) {
            container.addEventListener('click', async (e) => {
                const item = e.target.closest('.cart-item');
                if (!item) return;
                const id = item.dataset.id;
                const action = e.target.dataset.action;
                const cart = await CART.get();
                const current = (cart.items || []).find((i) => i.productId === id);
                if (!current) return;

                if (action === 'increase') {
                    await CART.updateItem(id, (current.quantity || 1) + 1);
                } else if (action === 'decrease') {
                    const qty = (current.quantity || 1) - 1;
                    if (qty <= 0) await CART.removeItem(id);
                    else await CART.updateItem(id, qty);
                } else if (action === 'remove') {
                    await CART.removeItem(id);
                }
                await renderCart();
                await UTILS.refreshCartBadge();
            });
        }

        document.getElementById('checkoutBtn')?.addEventListener('click', () => {
            window.location.href = 'checkout.html';
        });
    }

    document.addEventListener('DOMContentLoaded', async () => {
        UTILS.bindHeaderActions();
        await renderCart();
        bindEvents();
        await UTILS.refreshCartBadge();
    });
})(window);
