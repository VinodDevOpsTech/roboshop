/**
 * MAXIFY Smart Notifications
 * Centralized, preference-aware notification system. No spam.
 * Uses NotificationService abstraction.
 */
(function (global) {
    'use strict';

    const U = global.MAXIFY_UTILS;
    const SVC = global.MAXIFY_SERVICES;

    const PREFS = [
        { id: 'price_drops', label: 'Price drops' },
        { id: 'back_in_stock', label: 'Back in stock' },
        { id: 'order_updates', label: 'Order updates' },
        { id: 'delivery_updates', label: 'Delivery updates' },
        { id: 'wishlist', label: 'Wishlist updates' },
        { id: 'rewards', label: 'Rewards updates' },
        { id: 'drops', label: 'Exclusive drops' }
    ];

    function renderPrefs() {
        const prefs = SVC.NotificationService.getPreferences();
        const wrap = document.getElementById('notificationPrefs');
        if (!wrap) return;

        wrap.innerHTML = PREFS.map((p) => `
            <label class="pref-row">
                <input type="checkbox" data-pref="${p.id}" ${prefs[p.id] ? 'checked' : ''} aria-label="${U.escapeHtml(p.label)}">
                <span>${U.escapeHtml(p.label)}</span>
            </label>
        `).join('');

        wrap.addEventListener('change', (e) => {
            const cb = e.target.closest('input[data-pref]');
            if (!cb) return;
            const prefs = SVC.NotificationService.getPreferences();
            prefs[cb.dataset.pref] = cb.checked;
            SVC.NotificationService.savePreferences(prefs);
        });
    }

    function renderEmpty() {
        const list = document.getElementById('notifList');
        if (!list) return;
        list.innerHTML = `
            <div class="smart-empty">
                <strong>No notifications yet.</strong>
                <span>Alerts for price drops, back-in-stock, orders, and more will appear here when a notification provider is connected.</span>
            </div>
        `;
    }

    document.addEventListener('DOMContentLoaded', () => {
        U.bindHeaderActions();
        renderPrefs();
        renderEmpty();
        U.refreshCartBadge();
    });
})(window);