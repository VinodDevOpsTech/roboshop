/**
 * MAXIFY Member Lounge
 * Premium loyalty area. Tiers and benefits are tied to explicit business
 * rules. Membership status is only shown from a connected account service.
 */
(function (global) {
    'use strict';

    const U = global.MAXIFY_UTILS;
    const SVC = global.MAXIFY_SERVICES;

    function renderTiers() {
        const tiers = SVC.MemberLoungeService.getTiers();
        const wrap = document.getElementById('tierList');
        if (!wrap) return;
        wrap.innerHTML = tiers.map((t) => `
            <article class="tier-card">
                <h2>${U.escapeHtml(t.name)}</h2>
                <p class="tier-desc">${U.escapeHtml(t.description)}</p>
                <ul class="tier-benefits">
                    ${t.benefits.map((b) => `<li>${U.escapeHtml(b)}</li>`).join('')}
                </ul>
            </article>
        `).join('');
    }

    function renderStatus() {
        const card = document.getElementById('memberStatus');
        if (!card) return;
        card.innerHTML = `
            <div class="summary-card">
                <h3>Your Membership</h3>
                <p>Membership status is only shown from a connected account service.</p>
                <p class="payment-hint">Sign in from the home page and connect your account to see your tier, MAX Points, and early-access benefits.</p>
            </div>
        `;
    }

    document.addEventListener('DOMContentLoaded', () => {
        U.bindHeaderActions();
        renderTiers();
        renderStatus();
        U.refreshCartBadge();
    });
})(window);