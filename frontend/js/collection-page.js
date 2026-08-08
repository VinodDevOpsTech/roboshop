/**
 * MAXIFY Collection page
 */
(function (global) {
    'use strict';

    const PRODUCTS = global.MAXIFY_PRODUCTS;
    const UTILS = global.MAXIFY_UTILS;

    function getCollectionSlug() {
        const params = new URLSearchParams(window.location.search);
        return params.get('c') || 'max-deals';
    }

    document.addEventListener('DOMContentLoaded', () => {
        const slug = getCollectionSlug();
        const meta = PRODUCTS.COLLECTIONS[slug] || { title: 'Collection', tagline: '' };
        const items = PRODUCTS.getByCollection(slug);

        document.title = meta.title + ' — MAXIFY';
        const titleEl = document.getElementById('collectionTitle');
        const taglineEl = document.getElementById('collectionTagline');
        const gridEl = document.getElementById('collectionGrid');

        if (titleEl) titleEl.textContent = meta.title;
        if (taglineEl) taglineEl.textContent = meta.tagline;

        if (gridEl) {
            if (items.length === 0) {
                gridEl.innerHTML = '<div class="empty-state"><p>Nothing here yet.</p><a href="index.html" class="btn btn-primary btn-shine">Explore MAXIFY</a></div>';
            } else {
                gridEl.innerHTML = items.map((p) => PRODUCTS.renderProductCard(p, { compact: meta.layout === 'compact' })).join('');
                PRODUCTS.bindAddToCart(gridEl);
            }
        }

        UTILS.bindHeaderActions();
        UTILS.refreshCartBadge();
    });
})(window);
