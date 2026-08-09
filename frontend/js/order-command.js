/**
 * MAXIFY Order Command Center
 * Premium order management. Uses the last confirmed demo order; connect
 * the Order service for live tracking, cancel, return, refund.
 */
(function (global) {
    'use strict';

    const U = global.MAXIFY_UTILS;
    const SVC = global.MAXIFY_SERVICES;

    function renderOrder(order) {
        const wrap = document.getElementById('orderDetail');
        if (!wrap) return;

        const total = order.items.reduce((s, i) => s + (Number(i.price) || 0) * (i.quantity || 1), 0);

        wrap.innerHTML = `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <p class="eyebrow">ORDER</p>
                        <h2>#${U.escapeHtml(order.id)}</h2>
                    </div>
                    <span class="order-status">${U.escapeHtml(order.status)}</span>
                </div>

                <div class="order-timeline">
                    ${order.timeline.map((step) => `
                        <div class="timeline-step ${step.done ? 'done' : ''}">
                            <span class="timeline-dot"></span>
                            <span class="timeline-label">${U.escapeHtml(step.label)}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="order-items">
                    ${order.items.map((i) => `
                        <div class="order-item-row">
                            <span>${U.escapeHtml(i.name)} × ${i.quantity || 1}</span>
                            <span>${U.formatRupee((i.price || 0) * (i.quantity || 1))}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="order-summary-row">
                    <span>Total</span>
                    <strong>${U.formatRupee(order.total || total)}</strong>
                </div>

                <p class="order-note">${U.escapeHtml(order.note || '')}</p>

                <div class="order-actions">
                    <button class="btn btn-primary btn-shine btn-sm data-reorder">Buy Again</button>
                    <button class="btn btn-outline btn-shine btn-sm data-track">Track</button>
                    <button class="btn btn-outline btn-shine btn-sm data-cancel">Cancel</button>
                    <button class="btn btn-outline btn-shine btn-sm data-return">Return</button>
                    <button class="btn btn-outline btn-shine btn-sm data-invoice">Invoice</button>
                </div>
            </div>
        `;

        wrap.querySelector('.data-reorder')?.addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const CART = global.ROBOSHOP_CART;
            if (!CART) return;
            for (const item of order.items || []) {
                await CART.addItem({ productId: item.productId || item.id, name: item.name, price: item.price, quantity: item.quantity || 1 });
            }
            btn.textContent = 'Added to Bag';
            btn.classList.add('btn-success');
            setTimeout(() => { btn.textContent = 'Buy Again'; btn.classList.remove('btn-success'); }, 1500);
            await U.refreshCartBadge();
        });

        wrap.querySelector('.data-track')?.addEventListener('click', (e) => {
            e.target.textContent = 'Live tracking pending provider';
        });
        wrap.querySelector('.data-cancel')?.addEventListener('click', (e) => {
            e.target.textContent = 'Cancel requires order service';
        });
        wrap.querySelector('.data-return')?.addEventListener('click', (e) => {
            e.target.textContent = 'Return requires order service';
        });
        wrap.querySelector('.data-invoice')?.addEventListener('click', (e) => {
            e.target.textContent = 'Invoice requires order service';
        });
    }

    async function init() {
        U.bindHeaderActions();
        const result = await SVC.OrderService.getOrders();
        const orders = result.orders || [];

        const empty = document.getElementById('ordersEmpty');
        if (empty) empty.hidden = orders.length !== 0;

        if (orders.length) renderOrder(orders[0]);
        else {
            const grid = document.getElementById('orderDetail');
            if (grid) grid.innerHTML = '';
        }
        U.refreshCartBadge();
    }

    document.addEventListener('DOMContentLoaded', init);
})(window);