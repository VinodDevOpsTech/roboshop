/**
 * RoboShop API client
 * Lightweight wrapper around fetch with auth headers and error handling.
 */
(function (global) {
    'use strict';

    const CONFIG = global.ROBOSHOP_CONFIG;

    /**
     * Build a complete URL given a service name and a path.
     * @param {string} service - One of 'catalogue', 'user', 'cart', 'payment'.
     * @param {string} path - Endpoint path (e.g. '/products').
     * @returns {string}
     */
    function buildUrl(service, path) {
        const base = CONFIG.apiBase[service] || '';
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        return `${base}${cleanPath}`;
    }

    /**
     * Perform a fetch request with sensible defaults.
     * @param {string} url
     * @param {object} options
     * @returns {Promise<*>}
     */
    async function request(url, options) {
        const opts = Object.assign({
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            timeout: CONFIG.requestTimeoutMs
        }, options || {});

        // Attach auth token if present
        const token = localStorage.getItem(CONFIG.storage.token);
        if (token) {
            opts.headers['Authorization'] = `Bearer ${token}`;
        }

        // Body serialization
        if (opts.body && typeof opts.body !== 'string') {
            opts.body = JSON.stringify(opts.body);
        }

        // Timeout via AbortController
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), opts.timeout);
        opts.signal = controller.signal;

        try {
            const response = await fetch(url, opts);
            clearTimeout(timeoutId);

            const contentType = response.headers.get('content-type') || '';
            const isJson = contentType.includes('application/json');
            const payload = isJson ? await response.json() : await response.text();

            if (!response.ok) {
                const message = (isJson && payload && payload.message)
                    ? payload.message
                    : `Request failed with status ${response.status}`;
                const error = new Error(message);
                error.status = response.status;
                error.payload = payload;
                throw error;
            }

            return payload;
        } catch (err) {
            clearTimeout(timeoutId);
            if (err.name === 'AbortError') {
                throw new Error('Request timed out. Please try again.');
            }
            throw err;
        }
    }

    const ApiClient = {
        buildUrl,

        catalogue: {
            list: () => request(buildUrl('catalogue', CONFIG.endpoints.catalogue.list)),
            get: (id) => request(buildUrl('catalogue', CONFIG.endpoints.catalogue.get(id))),
            create: (data) => request(buildUrl('catalogue', CONFIG.endpoints.catalogue.create), {
                method: 'POST', body: data
            }),
            update: (id, data) => request(buildUrl('catalogue', CONFIG.endpoints.catalogue.update(id)), {
                method: 'PUT', body: data
            }),
            remove: (id) => request(buildUrl('catalogue', CONFIG.endpoints.catalogue.remove(id)), {
                method: 'DELETE'
            })
        },

        user: {
            register: (data) => request(buildUrl('user', CONFIG.endpoints.user.register), {
                method: 'POST', body: data
            }),
            login: (data) => request(buildUrl('user', CONFIG.endpoints.user.login), {
                method: 'POST', body: data
            }),
            get: (id) => request(buildUrl('user', CONFIG.endpoints.user.get(id))),
            update: (id, data) => request(buildUrl('user', CONFIG.endpoints.user.update(id)), {
                method: 'PUT', body: data
            }),
            remove: (id) => request(buildUrl('user', CONFIG.endpoints.user.remove(id)), {
                method: 'DELETE'
            })
        },

        cart: {
            get: (userId) => request(buildUrl('cart', CONFIG.endpoints.cart.get(userId))),
            add: (userId, data) => request(buildUrl('cart', CONFIG.endpoints.cart.add(userId)), {
                method: 'POST', body: data
            }),
            update: (userId, itemId, data) => request(
                buildUrl('cart', CONFIG.endpoints.cart.update(userId, itemId)),
                { method: 'PUT', body: data }
            ),
            remove: (userId, itemId) => request(
                buildUrl('cart', CONFIG.endpoints.cart.remove(userId, itemId)),
                { method: 'DELETE' }
            ),
            clear: (userId) => request(buildUrl('cart', CONFIG.endpoints.cart.clear(userId)), {
                method: 'DELETE'
            })
        },

        payment: {
            methods: (amount, userId) => request(
                buildUrl('payment', CONFIG.endpoints.payment.methods(amount, userId))
            ),
            validate: (data) => request(buildUrl('payment', CONFIG.endpoints.payment.validate), {
                method: 'POST', body: data
            }),
            pay: (userId, data) => request(buildUrl('payment', CONFIG.endpoints.payment.pay(userId)), {
                method: 'POST', body: data
            }),
            saved: (userId) => request(buildUrl('payment', CONFIG.endpoints.payment.saved(userId)))
        }
    };

    global.ROBOSHOP_API = ApiClient;
})(window);
