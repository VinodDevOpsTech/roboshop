/**
 * MAXIFY Checkout page
 */
(function (global) {
    'use strict';

    const CHECKOUT = global.MAXIFY_CHECKOUT;
    const UTILS = global.MAXIFY_UTILS;
    const AUTH = global.ROBOSHOP_AUTH;

    function renderSavedAddresses() {
        const container = document.getElementById('savedAddresses');
        if (!container) return;

        const addresses = CHECKOUT.getSavedAddresses();
        if (addresses.length === 0) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = `
            <h3>Saved Addresses</h3>
            <div class="address-cards">
                ${addresses.map((a) => `
                    <label class="address-card">
                        <input type="radio" name="savedAddress" value="${UTILS.escapeHtml(a.id)}">
                        <div>
                            <strong>${UTILS.escapeHtml(a.name)}</strong>
                            <p>${UTILS.escapeHtml(a.line1)}, ${UTILS.escapeHtml(a.city)}</p>
                        </div>
                    </label>
                `).join('')}
            </div>
        `;
    }

    function renderSummary() {
        const summary = CHECKOUT.getOrderSummary();
        const el = document.getElementById('checkoutSummary');
        if (!el || !summary) return;

        el.innerHTML = `
            ${(summary.items || []).map((i) => `
                <div class="summary-row">
                    <span>${UTILS.escapeHtml(i.name)} × ${i.quantity || 1}</span>
                    <span>${UTILS.formatRupee((i.price || 0) * (i.quantity || 1))}</span>
                </div>
            `).join('')}
            <div class="summary-divider"></div>
            <div class="summary-row summary-total"><span>Payable</span><span>${UTILS.formatRupee(summary.total)}</span></div>
        `;
    }

    function getFormAddress() {
        return {
            name: document.getElementById('addrName')?.value?.trim(),
            phone: document.getElementById('addrPhone')?.value?.trim(),
            line1: document.getElementById('addrLine1')?.value?.trim(),
            line2: document.getElementById('addrLine2')?.value?.trim(),
            city: document.getElementById('addrCity')?.value?.trim(),
            state: document.getElementById('addrState')?.value?.trim(),
            pincode: document.getElementById('addrPincode')?.value?.trim(),
        };
    }

    function validateAddress(addr) {
        if (!addr.name || !addr.phone || !addr.line1 || !addr.city || !addr.state || !addr.pincode) {
            return 'Please complete all required address fields.';
        }
        if (addr.pincode.length !== 6) return 'Enter a valid 6-digit PIN code.';
        return null;
    }

    function bindEvents() {
        document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
            e.preventDefault();

            const saved = document.querySelector('input[name="savedAddress"]:checked');
            let address;

            if (saved) {
                address = CHECKOUT.getSavedAddresses().find((a) => a.id === saved.value);
            } else {
                address = getFormAddress();
                const err = validateAddress(address);
                if (err) {
                    alert(err);
                    return;
                }
                CHECKOUT.saveAddressToProfile(address);
            }

            CHECKOUT.saveAddress(address);
            window.location.href = 'payment.html';
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const summary = CHECKOUT.getOrderSummary();
        if (!summary || !summary.items?.length) {
            window.location.href = 'cart.html';
            return;
        }

        renderSavedAddresses();
        renderSummary();
        bindEvents();
        UTILS.bindHeaderActions();
        UTILS.refreshCartBadge();
    });
})(window);
