/**
 * MAXIFY Bundle Builder
 * Build complete product setups. No invented compatibility claims.
 */
(function (global) {
    'use strict';

    const SVC = global.MAXIFY_SERVICES;
    const U = global.MAXIFY_UTILS;
    const P = global.MAXIFY_PRODUCTS;

    let selectedBundle = null;

    function byId(id) {
        return P.PRODUCTS.find((p) => p.id === id);
    }

    function renderBundles() {
        const bundles = SVC.BundleService.getBundles();
        const list = document.getElementById('bundleList');
        if (!list) return;
        list.innerHTML = bundles.map((b, idx) => {
            const total = b.items.reduce((s, it) => s + it.product.price, 0);
            return `
                <article class="bundle-card" data-bundle="${idx}">
                    <div class="bundle-header">
                        <div>
                            <h2>${U.escapeHtml(b.info.name)}</h2>
                            <p>${U.escapeHtml(b.info.description)}</p>
                        </div>
                        <div class="bundle-total">
                            <span>Total</span>
                            <strong>${U.formatRupee(total)}</strong>
                        </div>
                    </div>
                    <div class="bundle-slots" data-bundle-slots="${idx}"></div>
                    <button class="btn btn-primary btn-shine btn-premium add-bundle" data-bundle="${idx}">
                        Add Bundle to Bag
                    </button>
                </article>
            `;
        }).join('');

        bundles.forEach((b, idx) => {
            renderSlots(idx, b);
        });
    }

    function renderSlots(idx, bundle) {
        const wrap = document.querySelector(`[data-bundle-slots="${idx}"]`);
        if (!wrap) return;
        const total = bundle.items.reduce((s, it) => s + it.product.price, 0);

        wrap.innerHTML = bundle.items.map((item) => {
            const p = item.product;
            return `
                <div class="bundle-slot" data-slot="${item.slotId}" data-bundle="${idx}">
                    <div class="slot-label">${U.escapeHtml(item.label)}</div>
                    <div class="slot-product">
                        <span class="slot-image">${p.image}</span>
                        <div class="slot-info">
                            <h3>${U.escapeHtml(p.name)}</h3>
                            <p>${U.formatRupee(p.price)}</p>
                            <select class="slot-select" data-slot-select="${item.slotId}" data-bundle="${idx}" aria-label="Replace ${U.escapeHtml(item.label)}">
                                ${item.slot.options ? item.slot.options.map((optId) => {
                                    const opt = byId(optId);
                                    return `<option value="${optId}" ${optId === p.id ? 'selected' : ''}>${U.escapeHtml(opt.name)}</option>`;
                                }).join('') : `<option value="${p.id}">${U.escapeHtml(p.name)}</option>`}
                            </select>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const totalEl = wrap.closest('.bundle-card').querySelector('.bundle-total strong');
        if (totalEl) totalEl.textContent = U.formatRupee(total);
    }

    function bindEvents() {
        document.addEventListener('click', async (e) => {
            const add = e.target.closest('.add-bundle');
            if (!add) return;

            const idx = Number(add.dataset.bundle);
            const bundles = SVC.BundleService.getBundles();
            const bundle = bundles[idx];

            for (const item of bundle.items) {
                const select = document.querySelector(`[data-slot-select="${item.slotId}"][data-bundle="${idx}"]`);
                const productId = select ? select.value : item.product.id;
                const product = byId(productId);
                await global.ROBOSHOP_CART.addItem({
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: 1
                });
            }

            add.textContent = 'Added to Bag';
            add.classList.add('btn-success');
            setTimeout(() => {
                add.textContent = 'Add Bundle to Bag';
                add.classList.remove('btn-success');
            }, 1500);
            await U.refreshCartBadge();
        });

        document.addEventListener('change', (e) => {
            const sel = e.target.closest('[data-slot-select]');
            if (!sel) return;
            const idx = Number(sel.dataset.bundle);
            const slotId = sel.dataset.slotSelect;
            const bundles = SVC.BundleService.getBundles();
            const bundle = bundles[idx];
            const newProduct = byId(sel.value);

            const card = document.querySelector(`[data-bundle="${idx}"] .bundle-slots`);
            if (card) {
                const slot = card.querySelector(`[data-slot="${slotId}"]`);
                if (slot) {
                    slot.querySelector('.slot-info h3').textContent = newProduct.name;
                    slot.querySelector('.slot-info p').textContent = U.formatRupee(newProduct.price);
                }
                // Recalculate total
                const total = bundles[idx].items.reduce((s, item) => {
                    const itemSelect = document.querySelector(`[data-slot-select="${item.slotId}"][data-bundle="${idx}"]`);
                    const pid = itemSelect ? itemSelect.value : item.product.id;
                    return s + byId(pid).price;
                }, 0);
                card.closest('.bundle-card').querySelector('.bundle-total strong').textContent = U.formatRupee(total);
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        U.bindHeaderActions();
        renderBundles();
        bindEvents();
        U.refreshCartBadge();
    });
})(window);