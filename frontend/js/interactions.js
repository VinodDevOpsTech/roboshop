/**
 * Premium micro-interactions — shine, elevation, press
 */
(function (global) {
    'use strict';

    function initPremiumButtons() {
        document.querySelectorAll('.btn-premium, .btn-primary, .btn-cta, .btn-outline, .payment-card-action').forEach((btn) => {
            if (btn.dataset.shineInit) return;
            btn.dataset.shineInit = 'true';
            btn.classList.add('btn-shine');
        });
    }

    function initProductCards() {
        document.querySelectorAll('.product-card').forEach((card) => {
            if (card.dataset.cardInit) return;
            card.dataset.cardInit = 'true';

            const wishlist = card.querySelector('.wishlist-btn');
            if (wishlist) {
                wishlist.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    wishlist.classList.toggle('active');
                });
            }
        });
    }

    function initPaymentCards() {
        document.querySelectorAll('.payment-method-card').forEach((card) => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('input, button, select, a')) return;
                document.querySelectorAll('.payment-method-card').forEach((c) => c.classList.remove('selected'));
                card.classList.add('selected');
                card.dispatchEvent(new CustomEvent('payment-select', { bubbles: true, detail: { id: card.dataset.method } }));
            });
        });
    }

    function initSkeletons() {
        document.querySelectorAll('[data-skeleton]').forEach((el) => {
            el.classList.add('skeleton');
        });
    }

    function init() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        initPremiumButtons();
        initProductCards();
        initPaymentCards();
    }

    document.addEventListener('DOMContentLoaded', init);

    global.MAXIFY_INTERACTIONS = { init, initPaymentCards, initPremiumButtons };
})(window);
