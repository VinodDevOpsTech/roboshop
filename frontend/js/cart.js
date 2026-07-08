/**
 * RoboShop Cart Module
 * Manages a per-user shopping cart with a localStorage fallback and
 * server-side persistence through the Cart service.
 */
(function (global) {
    'use strict';

    const API = global.ROBOSHOP_API;
    const CONFIG = global.ROBOSHOP_CONFIG;
    const AUTH = global.ROBOSHOP_AUTH;

    const Cart = {
        /**
         * Get the current cart for the logged-in user.
         * Falls back to a local storage representation.
         * @returns {Promise<{items: Array<{productId:string,name:string,price:number,quantity:number}>}>}
         */
        async get() {
            const user = AUTH.getUser();
            if (!user) {
                return { items: this._getLocal() };
            }
            try {
                return await API.cart.get(user.id);
            } catch (_) {
                return { items: this._getLocal() };
            }
        },

        /**
         * Add an item to the cart.
         * @param {{productId:string,name:string,price:number,quantity?:number}} product
         * @returns {Promise<object>}
         */
        async addItem(product) {
            if (!product || !product.productId) {
                throw new Error('Product is required to add to cart.');
            }
            const user = AUTH.getUser();
            const quantity = product.quantity || 1;

            if (user) {
                return API.cart.add(user.id, { ...product, quantity });
            }

            // Local fallback
            const items = this._getLocal();
            const existing = items.find((it) => it.productId === product.productId);
            if (existing) {
                existing.quantity += quantity;
            } else {
                items.push({ ...product, quantity });
            }
            this._setLocal(items);
            return { items };
        },

        /**
         * Update the quantity of a cart item.
         * @param {string} itemId
         * @param {number} quantity
         * @returns {Promise<object>}
         */
        async updateItem(itemId, quantity) {
            const user = AUTH.getUser();
            if (user) {
                return API.cart.update(user.id, itemId, { quantity });
            }
            const items = this._getLocal();
            const item = items.find((it) => it.productId === itemId);
            if (item) {
                item.quantity = quantity;
                this._setLocal(items);
            }
            return { items };
        },

        /**
         * Remove an item from the cart.
         * @param {string} itemId
         * @returns {Promise<object>}
         */
        async removeItem(itemId) {
            const user = AUTH.getUser();
            if (user) {
                return API.cart.remove(user.id, itemId);
            }
            const items = this._getLocal().filter((it) => it.productId !== itemId);
            this._setLocal(items);
            return { items };
        },

        /**
         * Clear all items from the cart.
         * @returns {Promise<object>}
         */
        async clear() {
            const user = AUTH.getUser();
            if (user) {
                return API.cart.clear(user.id);
            }
            this._setLocal([]);
            return { items: [] };
        },

        /**
         * Get the total number of items currently in the cart.
         * @returns {Promise<number>}
         */
        async itemCount() {
            const cart = await this.get();
            return (cart.items || []).reduce((sum, it) => sum + (it.quantity || 0), 0);
        },

        /* -------------------- private helpers -------------------- */

        _getLocal() {
            try {
                const raw = localStorage.getItem(CONFIG.storage.cart);
                return raw ? JSON.parse(raw) : [];
            } catch (_) {
                return [];
            }
        },

        _setLocal(items) {
            localStorage.setItem(CONFIG.storage.cart, JSON.stringify(items));
        }
    };

    global.ROBOSHOP_CART = Cart;
})(window);
