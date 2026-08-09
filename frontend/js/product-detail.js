/**
 * MAXIFY Product Detail
 * Combines Product Passport, Trust Score, Price Intelligence, and
 * Review Intelligence. Only real data is shown; provider-pending
 * states are honest.
 */
(function (global) {
    'use strict';

    const U = global.MAXIFY_UTILS;
    const P = global.MAXIFY_PRODUCTS;
    const SVC = global.MAXIFY_SERVICES;
    const CART = global.ROBOSHOP_CART;

    function getProductId() {
        const params = new URLSearchParams(window.location.search);
        return params.get('id') || 'p1';
    }

    function renderProduct(product) {
        const wrap = document.getElementById('productDetail');
        if (!wrap) return;

        wrap.innerHTML = `
            <div class="product-detail-card">
                <div class="product-detail-media">
                    <div class="product-detail-image">${product.image || '🛍️'}</div>
                    ${product.badge ? `<span class="product-badge">${U.escapeHtml(product.badge)}</span>` : ''}
                </div>
                <div class="product-detail-info">
                    <p class="eyebrow">${U.escapeHtml(product.category || '')}</p>
                    <h1>${U.escapeHtml(product.name)}</h1>
                    <p class="product-detail-price">${U.formatRupee(product.price)}</p>
                    <p class="product-detail-desc">${U.escapeHtml(product.description || 'Catalog product. Connect the catalogue API for full details.')}</p>
                    <div class="product-detail-actions">
                        <button class="btn btn-primary btn-shine btn-premium" data-action="add-to-cart" data-id="${U.escapeHtml(product.id)}" data-name="${U.escapeHtml(product.name)}" data-price="${product.price}">Add to Bag</button>
                        <button class="btn btn-outline btn-shine btn-premium" data-action="wishlist" data-id="${U.escapeHtml(product.id)}">♡ Wishlist</button>
                    </div>
                </div>
            </div>
        `;

        wrap.querySelector('[data-action="add-to-cart"]')?.addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            await CART.addItem({ productId: product.id, name: product.name, price: product.price, quantity: 1 });
            btn.textContent = 'Added';
            btn.classList.add('btn-success');
            setTimeout(() => { btn.textContent = 'Add to Bag'; btn.classList.remove('btn-success'); }, 1500);
            await U.refreshCartBadge();
        });

        wrap.querySelector('[data-action="wishlist"]')?.addEventListener('click', (e) => {
            const btn = e.currentTarget;
            const W = global.MAXIFY_WISHLIST;
            if (W) {
                const items = W.getItems();
                if (!items.find((i) => i.productId === product.id)) {
                    items.push({ productId: product.id, name: product.name, price: product.price, addedAt: Date.now() });
                    W.saveItems(items);
                }
            }
            btn.textContent = '♥ Saved';
            btn.classList.add('btn-success');
            setTimeout(() => { btn.textContent = '♡ Wishlist'; btn.classList.remove('btn-success'); }, 1500);
        });
    }

    function renderPassport(product) {
        const wrap = document.getElementById('productPassport');
        if (!wrap) return;

        const fields = [
            { label: 'Brand', value: product.brand },
            { label: 'Category', value: product.category },
            { label: 'Warranty', value: product.warranty },
            { label: 'Seller', value: product.seller },
            { label: 'Origin', value: product.origin },
            { label: 'What\'s included', value: product.included }
        ].filter((f) => f.value);

        wrap.innerHTML = fields.length
            ? `<div class="passport-grid">${fields.map((f) => `<div class="passport-field"><span>${U.escapeHtml(f.label)}</span><strong>${U.escapeHtml(f.value)}</strong></div>`).join('')}</div>`
            : `<p class="payment-hint">Product passport details (brand, warranty, seller, origin) will appear here when the catalogue API provides them. No authentication claim is made without a real verification system.</p>`;
    }

    function renderTrustScore(product) {
        const wrap = document.getElementById('trustScore');
        if (!wrap) return;
        const result = SVC.TrustScoreService.compute(product);
        if (!result.available) {
            wrap.innerHTML = `<p class="payment-hint">${U.escapeHtml(result.message)}</p>`;
            return;
        }
        wrap.innerHTML = `
            <div class="trust-score-value">${result.score}<span>/100</span></div>
            <ul class="trust-breakdown">
                ${result.breakdown.map((b) => `<li><span>${U.escapeHtml(b.label)}</span><strong>${U.escapeHtml(b.value)}</strong></li>`).join('')}
            </ul>
            <p class="payment-hint">${U.escapeHtml(result.message)}</p>
        `;
    }

    function renderPriceIntelligence(product) {
        const wrap = document.getElementById('priceIntelligence');
        if (!wrap) return;
        const insight = SVC.PriceIntelligenceService.getInsight(product);
        if (!insight.available) {
            wrap.innerHTML = `<p class="payment-hint">${U.escapeHtml(insight.message)}</p>`;
            return;
        }
        wrap.innerHTML = `
            <div class="price-insight">
                <span class="price-current">${U.formatRupee(insight.current)}</span>
                <span class="price-previous">${U.formatRupee(insight.previous)}</span>
                <span class="price-trend ${insight.trend}">${U.escapeHtml(insight.trend)}</span>
            </div>
            <p class="payment-hint">${U.escapeHtml(insight.message)}</p>
        `;
    }

    function renderReviewIntelligence() {
        const wrap = document.getElementById('reviewIntelligence');
        if (!wrap) return;
        const result = SVC.ReviewIntelligenceService;
        if (!result.isConnected()) {
            wrap.innerHTML = `<p class="payment-hint">${U.escapeHtml('Review analysis is not connected in this demo. Connect a review-analysis provider to surface common themes and concerns.')}</p>`;
            return;
        }
        wrap.innerHTML = `<p class="payment-hint">Review insights will appear here when the provider is connected.</p>`;
    }

    function renderRelated(product) {
        const wrap = document.getElementById('relatedProducts');
        if (!wrap) return;
        const related = P.PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
        wrap.innerHTML = related.length
            ? related.map((p) => P.renderProductCard(p)).join('')
            : `<p class="payment-hint">Related products will appear here from the catalogue.</p>`;
        P.bindAddToCart(wrap);
    }

    document.addEventListener('DOMContentLoaded', () => {
        U.bindHeaderActions();
        const product = P.getProduct(getProductId());
        if (!product) {
            document.getElementById('productDetail').innerHTML = '<div class="empty-state"><h2>Product not found.</h2><a href="index.html" class="btn btn-primary btn-shine">Return to MAXIFY</a></div>';
            return;
        }
        document.title = product.name + ' — MAXIFY';
        renderProduct(product);
        renderPassport(product);
        renderTrustScore(product);
        renderPriceIntelligence(product);
        renderReviewIntelligence();
        renderRelated(product);
        U.refreshCartBadge();
    });
})(window);