/**
 * RoboShop Frontend Configuration
 * Centralized application configuration and environment detection.
 */
(function (global) {
    'use strict';

    /**
     * Determine the API base URL.
     * When the frontend is served by Nginx, requests are reverse-proxied
     * through /api/* paths. When the page is opened directly from the
     * filesystem, fall back to localhost ports for development.
     */
    const API_BASE = (function () {
        const protocol = window.location.protocol;
        const host = window.location.hostname || 'localhost';

        // When served over HTTP(S) through Nginx, use the /api/* routes.
        if (protocol === 'http:' || protocol === 'https:') {
            return {
                catalogue: '/api/catalogue',
                user: '/api/user',
                cart: '/api/cart',
                payment: '/api/payment'
            };
        }

        // Fallback for local file:// testing
        return {
            catalogue: `http://${host}:8080`,
            user: `http://${host}:8081`,
            cart: `http://${host}:8082`,
            payment: `http://${host}:8083`
        };
    })();

    const CONFIG = Object.freeze({
        apiBase: API_BASE,
        endpoints: {
            catalogue: {
                list:   '/products',
                get:    (id) => `/products/${id}`,
                create: '/products',
                update: (id) => `/products/${id}`,
                remove: (id) => `/products/${id}`
            },
            user: {
                register: '/register',
                login:    '/login',
                get:      (id) => `/users/${id}`,
                update:   (id) => `/users/${id}`,
                remove:   (id) => `/users/${id}`
            },
            cart: {
                get:    (userId) => `/cart/${userId}`,
                add:    (userId) => `/cart/${userId}/items`,
                update: (userId, itemId) => `/cart/${userId}/items/${itemId}`,
                remove: (userId, itemId) => `/cart/${userId}/items/${itemId}`,
                clear:  (userId) => `/cart/${userId}`
            },
            payment: {
                methods: (amount, userId) => `/methods?amount=${amount}&user_id=${encodeURIComponent(userId || '')}`,
                validate: '/validate',
                pay: (userId) => `/pay/${userId}`,
                saved: (userId) => `/saved/${userId}`
            }
        },
        storage: {
            user: 'maxify_user',
            token: 'maxify_token',
            cart: 'maxify_cart'
        },
        requestTimeoutMs: 15000
    });

    global.ROBOSHOP_CONFIG = CONFIG;
})(window);
