/**
 * MAXIFY Gift Studio
 * A premium editorial gifting experience. Recommendations are catalog
 * filtering only; no invented psychology.
 */
(function (global) {
    'use strict';

    const U = global.MAXIFY_UTILS;
    const SVC = global.MAXIFY_SERVICES;
    const P = global.MAXIFY_PRODUCTS;
    const CART = global.ROBOSHOP_CART;

    function renderOccasions() {
        const occasions = SVC.GiftStudioService.getOccasions();
        const wrap = document.getElementById('occasionPicker');
        if (!wrap) return;
        wrap.innerHTML = occasions.map((o) => `
            <button class="occasion-chip" data-occasion="${o.id}" type="button">
                <strong>${U.escapeHtml(o.name)}</strong>
                <small>${U.escapeHtml(o.hint)}</small>
            </button>
        `).join('');
    }

    function renderResults(occasion, budget) {
        const grid = document.getElementById('giftResults');
        const empty = document.getElementById('giftEmpty');
        if (!grid) return;
        const items = SVC.GiftStudioService.recommend(occasion, budget);

        if (empty) empty.hidden = items.length !== 0;
        if (items.length === 0) {
            grid.innerHTML = '';
            return;
        }

        grid.innerHTML = items.map((p) => {
            const card = P.renderProductCard(p);
            return card.replace('<article ', '<article data-gift-product="true" ');
        }).join('');
        P.bindAddToCart(grid);
        if (global.MAXIFY_INTERACTIONS) global.MAXIFY_INTERACTIONS.init();
    }

    function bindEvents() {
        document.getElementById('giftForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const occasion = document.getElementById('giftOccasion').value;
            const budget = Number(document.getElementById('giftBudget').value) || 0;
            renderResults(occasion, budget);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        U.bindHeaderActions();
        renderOccasions();
        bindEvents();
        renderResults('birthday', 0);
        U.refreshCartBadge();
    });
})(window);