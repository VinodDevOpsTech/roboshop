/**
 * MAXIFY Drop Calendar
 * Upcoming launches, exclusive drops, limited editions with subtle urgency.
 * No fabricated release dates - only plausible catalog teasers with explicit
 * "date to be announced" states unless a real catalog service provides dates.
 */
(function (global) {
    'use strict';

    const U = global.MAXIFY_UTILS;

    function getDrops() {
        const P = (global.MAXIFY_PRODUCTS && global.MAXIFY_PRODUCTS.PRODUCTS) || [];
        // No real release dates exist in this demo. Show catalog teasers with
        // honest "coming soon" status rather than fabricating specific dates.
        return P.filter((p) => (p.collections || []).includes('coming-soon') || (p.collections || []).includes('exclusive-drops'))
            .map((p) => ({
                product: p,
                status: 'Announced',
                date: null,
                note: 'Exact release date will be shown when the drop service provides it.',
            }))
            .concat(
                P.filter((p) => (p.collections || []).includes('limited-edition')).map((p) => ({
                    product: p,
                    status: 'Limited Edition',
                    date: null,
                    note: 'Limited availability. Release schedule pending provider data.',
                }))
            );
    }

    function render() {
        const grid = document.getElementById('dropGrid');
        const empty = document.getElementById('dropEmpty');
        const drops = getDrops();

        if (!grid) return;
        if (empty) empty.hidden = drops.length !== 0;
        if (drops.length === 0) {
            grid.innerHTML = '';
            return;
        }

        grid.innerHTML = drops.map((drop) => `
            <article class="drop-card">
                <div class="drop-image">${drop.product.image}</div>
                <span class="drop-badge">${U.escapeHtml(drop.status)}</span>
                <h3>${U.escapeHtml(drop.product.name)}</h3>
                <p class="drop-note">${U.escapeHtml(drop.note)}</p>
                <button class="btn btn-outline btn-shine btn-sm notify-me" data-id="${U.escapeHtml(drop.product.id)}">Notify Me</button>
            </article>
        `).join('');

        grid.addEventListener('click', (e) => {
            const btn = e.target.closest('.notify-me');
            if (!btn) return;
            btn.textContent = 'You will be notified';
            btn.classList.add('btn-success');
            setTimeout(() => {
                btn.textContent = 'Notify Me';
                btn.classList.remove('btn-success');
            }, 2200);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        U.bindHeaderActions();
        render();
        U.refreshCartBadge();
    });
})(window);