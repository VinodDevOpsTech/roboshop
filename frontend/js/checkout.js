/**
 * MAXIFY Checkout state management
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'maxify_checkout';
    const ORDER_KEY = 'maxify_last_order';

    const Checkout = {
        get() {
            try {
                const raw = sessionStorage.getItem(STORAGE_KEY);
                return raw ? JSON.parse(raw) : {};
            } catch (_) {
                return {};
            }
        },

        save(data) {
            const current = this.get();
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...data }));
        },

        clear() {
            sessionStorage.removeItem(STORAGE_KEY);
        },

        saveAddress(address) {
            this.save({ address });
        },

        getAddress() {
            return this.get().address || null;
        },

        saveOrderSummary(summary) {
            this.save({ summary });
        },

        getOrderSummary() {
            return this.get().summary || null;
        },

        savePayment(payment) {
            this.save({ payment });
        },

        getPayment() {
            return this.get().payment || null;
        },

        saveLastOrder(order) {
            sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
        },

        getLastOrder() {
            try {
                const raw = sessionStorage.getItem(ORDER_KEY);
                return raw ? JSON.parse(raw) : null;
            } catch (_) {
                return null;
            }
        },

        getSavedAddresses() {
            try {
                const raw = localStorage.getItem('maxify_addresses');
                return raw ? JSON.parse(raw) : [];
            } catch (_) {
                return [];
            }
        },

        saveAddressToProfile(address) {
            const addresses = this.getSavedAddresses();
            const exists = addresses.find((a) => a.id === address.id);
            if (!exists) {
                address.id = address.id || 'addr-' + Date.now();
                addresses.unshift(address);
                localStorage.setItem('maxify_addresses', JSON.stringify(addresses.slice(0, 5)));
            }
        },

        calculateSummary(items, options) {
            options = options || {};
            const subtotal = items.reduce((s, i) => s + (Number(i.price) || 0) * (i.quantity || 1), 0);
            const delivery = subtotal >= 999 ? 0 : 99;
            const discount = options.discount || 0;
            const rewards = options.rewards || 0;
            const giftCard = options.giftCard || 0;
            const tax = Math.round(subtotal * 0.18);
            const total = Math.max(0, subtotal + delivery + tax - discount - rewards - giftCard);

            return {
                items,
                subtotal,
                delivery,
                discount,
                rewards,
                giftCard,
                tax,
                total,
            };
        },
    };

    global.MAXIFY_CHECKOUT = Checkout;
})(window);
