/**
 * RoboShop Authentication Module
 * Handles login, registration, and current-user state in localStorage.
 */
(function (global) {
    'use strict';

    const API = global.ROBOSHOP_API;
    const CONFIG = global.ROBOSHOP_CONFIG;

    const Auth = {
        /**
         * Get the currently logged in user.
         * @returns {object|null}
         */
        getUser() {
            const raw = localStorage.getItem(CONFIG.storage.user);
            try {
                return raw ? JSON.parse(raw) : null;
            } catch (_) {
                return null;
            }
        },

        /**
         * Get the auth token, if any.
         * @returns {string|null}
         */
        getToken() {
            return localStorage.getItem(CONFIG.storage.token);
        },

        /**
         * Persist authentication details.
         * @param {object} user
         * @param {string} token
         */
        setSession(user, token) {
            localStorage.setItem(CONFIG.storage.user, JSON.stringify(user));
            if (token) {
                localStorage.setItem(CONFIG.storage.token, token);
            }
        },

        /**
         * Clear session data.
         */
        clearSession() {
            localStorage.removeItem(CONFIG.storage.user);
            localStorage.removeItem(CONFIG.storage.token);
        },

        /**
         * Check whether a user is currently authenticated.
         * @returns {boolean}
         */
        isAuthenticated() {
            return Boolean(this.getUser() && this.getToken());
        },

        /**
         * Register a new user.
         * @param {{username:string,email:string,password:string}} payload
         * @returns {Promise<object>}
         */
        async register(payload) {
            if (!payload || !payload.username || !payload.password) {
                throw new Error('Username and password are required.');
            }
            const result = await API.user.register(payload);
            const user = result?.data || result?.user;
            const token = user?.token || result?.token;
            if (user && token) {
                this.setSession({ id: user.id, username: user.username, email: user.email }, token);
            }
            return result;
        },

        /**
         * Log in an existing user.
         * @param {{username:string,password:string}} payload
         * @returns {Promise<object>}
         */
        async login(payload) {
            if (!payload || !payload.username || !payload.password) {
                throw new Error('Username and password are required.');
            }
            const result = await API.user.login(payload);
            const user = result?.data || result?.user;
            const token = user?.token || result?.token;
            if (user && token) {
                this.setSession({ id: user.id, username: user.username, email: user.email }, token);
            }
            return result;
        },

        /**
         * Log out the current user.
         */
        logout() {
            this.clearSession();
        }
    };

    global.ROBOSHOP_AUTH = Auth;
})(window);
