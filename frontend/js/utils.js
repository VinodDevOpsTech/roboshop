/**
 * MAXIFY shared utilities
 */
(function (global) {
    'use strict';

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatRupee(amount) {
        const num = Number(amount) || 0;
        return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    }

    function formatDate(date) {
        return new Date(date).toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        });
    }

    function getGuestId() {
        let id = localStorage.getItem('maxify_guest_id');
        if (!id) {
            id = 'guest-' + Math.random().toString(36).slice(2, 10);
            localStorage.setItem('maxify_guest_id', id);
        }
        return id;
    }

    function getCheckoutUserId() {
        const AUTH = global.ROBOSHOP_AUTH;
        const user = AUTH && AUTH.getUser();
        return user ? user.id : getGuestId();
    }

    function addDays(days) {
        const d = new Date();
        d.setDate(d.getDate() + days);
        return d.toISOString();
    }

    function bindHeaderActions() {
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => {
                window.location.href = 'cart.html';
            });
        }

        const AUTH = global.ROBOSHOP_AUTH;
        if (AUTH && AUTH.isAuthenticated()) {
            const loginBtn = document.getElementById('loginBtn');
            const registerBtn = document.getElementById('registerBtn');
            if (loginBtn) loginBtn.textContent = 'Account';
            if (registerBtn) {
                registerBtn.textContent = 'Sign Out';
                registerBtn.onclick = () => {
                    AUTH.logout();
                    window.location.reload();
                };
            }
        }
    }

    async function refreshCartBadge() {
        const CART = global.ROBOSHOP_CART;
        if (!CART) return;
        try {
            const count = await CART.itemCount();
            const el = document.getElementById('cartCount');
            if (el) el.textContent = String(count);
        } catch (_) { /* ignore */ }
    }

    global.MAXIFY_UTILS = {
        escapeHtml,
        formatRupee,
        formatDate,
        getGuestId,
        getCheckoutUserId,
        addDays,
        bindHeaderActions,
        refreshCartBadge,
    };
})(window);
