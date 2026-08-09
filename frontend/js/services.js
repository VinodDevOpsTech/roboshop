/* ==========================================================================
   MAXIFY Service Abstraction Layer
   --------------------------------------------------------------------------
   Clean service interfaces for real APIs later. Demo data is kept clearly
   separated from production logic. No unsupported claims are ever shown.
   ========================================================================== */
(function (global) {
    'use strict';

    /* ------------------------------------------------------------------
       Recommendation Engine — rule-based adapter now, ML later.
    ------------------------------------------------------------------ */
    const RecommendationEngine = {
        _provider: 'rule-based',
        setProvider(name) { this._provider = name; },
        getProvider() { return this._provider; },
        async recommend(opts) {
            const catalog = (global.MAXIFY_PRODUCTS && global.MAXIFY_PRODUCTS.PRODUCTS) || [];
            const memory = global.MAXIFY_MEMORY ? global.MAXIFY_MEMORY.getSignals() : {};
            const category = memory.lastCategory;
            let items = catalog;
            if (category) {
                const inCat = catalog.filter((p) => p.category === category);
                if (inCat.length) items = inCat;
            }
            return {
                provider: this._provider,
                items: items.slice(0, 4),
                note: 'Rule-based catalog selection. Connect a Recommendation API for personalised results.'
            };
        }
    };

    /* ------------------------------------------------------------------
       Computer Vision Provider — Visual Product Search backend.
    ------------------------------------------------------------------ */
    const VisualSearchProvider = {
        _active: false,
        isAvailable() { return this._active; },
        activate() { this._active = true; },
        async match() {
            if (!this._active) {
                return {
                    available: false,
                    message: 'Visual matching is not connected in this demo. Your image stays in this browser.',
                    matches: []
                };
            }
            return { available: true, message: 'Provider connected but not configured.', matches: [] };
        }
    };

    /* ------------------------------------------------------------------
       Review Intelligence Service — only surfaces themes when a real
       review-analysis provider is connected.
    ------------------------------------------------------------------ */
    const ReviewIntelligenceService = {
        _connected: false,
        isConnected() { return this._connected; },
        connect() { this._connected = true; },
        async analyze() {
            if (!this._connected) {
                return { connected: false, message: 'Review analysis is not connected in this demo.' };
            }
            return { connected: true, themes: [], concerns: [] };
        }
    };

    /* ------------------------------------------------------------------
       Price Intelligence — current/previous price only when real data
       exists. Predictions never shown unless provider computes them.
    ------------------------------------------------------------------ */
    const PriceIntelligenceService = {
        _provider: null,
        setProvider(provider) { this._provider = provider; },
        hasHistoricalData(product) {
            return Boolean(product && product.priceHistory && product.priceHistory.length >= 2);
        },
        getInsight(product) {
            if (!this.hasHistoricalData(product)) {
                return { available: false, message: 'Price history is not available for this product yet.' };
            }
            const current = product.price;
            const previous = product.priceHistory[product.priceHistory.length - 2].price;
            const trend = current < previous ? 'decreased' : current > previous ? 'increased' : 'stable';
            return {
                available: true,
                current: current,
                previous: previous,
                trend: trend,
                message: 'MAXIFY Price Insight: price has ' + trend + ' since last recorded value.'
            };
        }
    };

    /* ------------------------------------------------------------------
       Predictive Price Intelligence — UI-ready backend abstraction.
       No fake predictions are ever shown until a provider computes them.
    ------------------------------------------------------------------ */
    const PredictivePriceService = {
        _provider: null,
        setProvider(provider) { this._provider = provider; },
        async predict() {
            return {
                available: false,
                message: 'Predictive price analysis is not connected in this demo.',
                prediction: null
            };
        }
    };

    /* ------------------------------------------------------------------
       Trust Score — transparent, only computed from genuine signals.
    ------------------------------------------------------------------ */
    const TrustScoreService = {
        compute(product) {
            if (!product || (!product.reviewsCount && !product.verifiedPurchases)) {
                return {
                    available: false,
                    message: 'Trust score is not shown because verified purchase data is not available.',
                    score: null
                };
            }
            const rating = Number(product.rating) || 0;
            const verified = Number(product.verifiedPurchases) || 0;
            const completeness = this._completeness(product);
            const score = Math.round((rating * 50 + Math.min(verified, 100) * 0.4 + completeness * 10) / 1.6);
            return {
                available: true,
                score: Math.min(100, Math.max(0, score)),
                breakdown: [
                    { label: 'Customer rating', value: rating + ' / 5' },
                    { label: 'Verified purchases', value: verified + '%' },
                    { label: 'Information completeness', value: completeness + '%' }
                ],
                message: 'Score derived only from verified customer signals and product information completeness.'
            };
        },
        _completeness(product) {
            const fields = ['brand', 'warranty', 'seller', 'origin', 'included'];
            const present = fields.filter(function (f) { return product && product[f]; }).length;
            return Math.round((present / fields.length) * 100);
        }
    };

    /* ------------------------------------------------------------------
       Notification Service — centralised, preference-aware. No spam.
    ------------------------------------------------------------------ */
    const NotificationService = {
        _prefsKey: 'maxify_notification_prefs',
        getPreferences() {
            try {
                const raw = localStorage.getItem(this._prefsKey);
                return raw ? JSON.parse(raw) : { price_drops: true, back_in_stock: true, order_updates: true, delivery_updates: true, wishlist: true, rewards: true, drops: false };
            } catch (_) { return {}; }
        },
        savePreferences(prefs) {
            localStorage.setItem(this._prefsKey, JSON.stringify(prefs));
        },
        async list() {
            return {
                provider: 'local',
                notifications: [],
                note: 'Notification service is not connected. Enable preferences below; notifications will appear when a provider is connected.'
            };
        }
    };

    /* ------------------------------------------------------------------
       Member Lounge Service — tiers & benefits tied to real business rules.
    ------------------------------------------------------------------ */
    const MemberLoungeService = {
        getTiers() {
            return [
                { id: 'MINI', name: 'MINI', description: 'Entry tier for new members. Standard perks.', benefits: ['Standard delivery', 'Member pricing on select items'] },
                { id: 'MAX', name: 'MAX', description: 'For active shoppers.', benefits: ['Free standard delivery', 'Early access to member drops'] },
                { id: 'MAXPLUS', name: 'MAX+', description: 'For loyal members.', benefits: ['Free express delivery', 'Members-only collections', 'Priority support'] },
                { id: 'ELITE', name: 'MAXIFY ELITE', description: 'Top tier, invitation only.', benefits: ['Concierge priority', 'Exclusive events', 'Private previews'] }
            ];
        },
        async getStatus() {
            return {
                connected: false,
                message: 'Membership status is only shown from a connected account service.'
            };
        }
    };

    /* ==========================================================================
       MAXIFY Smart Shopping Memory
       Connects legitimate shopping context across sessions: recent searches,
       comparisons, wishlist, purchases, viewed products, saved bundles.
    ========================================================================== */
    const ShoppingMemory = {
        _key: 'maxify_memory',
        _read() {
            try {
                const raw = localStorage.getItem(this._key);
                return raw ? JSON.parse(raw) : {};
            } catch (_) { return {}; }
        },
        _write(data) {
            try {
                localStorage.setItem(this._key, JSON.stringify(data));
            } catch (_) { /* storage may be unavailable */ }
        },
        recordSearch(query) {
            const data = this._read();
            data.lastSearch = query || '';
            data.recentSearches = [query].concat((data.recentSearches || []).filter(function (s) { return s !== query; })).slice(0, 5);
            const cat = (global.MAXIFY_INTELLIGENCE && global.MAXIFY_INTELLIGENCE.detectCategory) ? global.MAXIFY_INTELLIGENCE.detectCategory(query) : '';
            if (cat) data.lastCategory = cat;
            this._write(data);
        },
        recordView(product) {
            const data = this._read();
            data.recentlyViewed = [product.id].concat((data.recentlyViewed || []).filter(function (id) { return id !== product.id; })).slice(0, 6);
            this._write(data);
        },
        recordVisit() {
            const data = this._read();
            data.lastVisit = Date.now();
            this._write(data);
        },
        getSignals() {
            const data = this._read();
            return {
                lastSearch: data.lastSearch || '',
                recentSearches: data.recentSearches || [],
                lastCategory: data.lastCategory || '',
                recentlyViewed: data.recentlyViewed || []
            };
        },
        hasContext() {
            const s = this.getSignals();
            return Boolean(s.lastSearch || s.lastCategory || s.recentlyViewed.length);
        },
        clear() {
            localStorage.removeItem(this._key);
        }
    };

    /* ==========================================================================
       Bundle Builder Service — selects curated compatible setups based on
       real product data only. No invented compatibility claims.
    ========================================================================== */
    const BundleService = {
        getBundles() {
            const P = (global.MAXIFY_PRODUCTS && global.MAXIFY_PRODUCTS.PRODUCTS) || [];
            const byId = function (id) { return P.find(function (p) { return p.id === id; }); };

            const gaming = {
                id: 'gaming-setup',
                name: 'Gaming Setup',
                description: 'Performance hardware for immersive play. Compatibility claims are not inferred; these are catalogue picks.',
                slots: [
                    { id: 'laptop', label: 'Laptop', defaultId: 'p2', options: ['p2', 'p1'] },
                    { id: 'mouse', label: 'Mouse', defaultId: 'p10', options: ['p10'] },
                    { id: 'keyboard', label: 'Keyboard', defaultId: 'p9', options: ['p9'] },
                    { id: 'headset', label: 'Headset', defaultId: 'p3', options: ['p3'] }
                ]
            };
            const home = {
                id: 'home-setup',
                name: 'Home & Living Setup',
                description: 'A curated home edit. No compatibility claims; products are simply catalogue recommendations.',
                slots: [
                    { id: 'light', label: 'Lighting', defaultId: 'p11', options: ['p11'] },
                    { id: 'decor', label: 'Decor', defaultId: 'p16', options: ['p16'] }
                ]
            };
            return [
                {
                    info: gaming,
                    items: gaming.slots.map(function (slot) {
                        const product = byId(slot.defaultId);
                        return { slotId: slot.id, label: slot.label, product: product, slot: slot };
                    })
                },
                {
                    info: home,
                    items: home.slots.map(function (slot) {
                        const product = byId(slot.defaultId);
                        return { slotId: slot.id, label: slot.label, product: product, slot: slot };
                    })
                }
            ];
        }
    };

    /* ==========================================================================
       Gift Studio Service — selects products by occasion/budget. No
       invented psychology — purely catalog filtering.
    ========================================================================== */
    const GiftStudioService = {
        getOccasions() {
            return [
                { id: 'birthday', name: 'Birthday', hint: 'A personal treat' },
                { id: 'anniversary', name: 'Anniversary', hint: 'A thoughtful gesture' },
                { id: 'festival', name: 'Festival', hint: 'Celebrate the season' },
                { id: 'thanks', name: 'Thank You', hint: 'A graceful note' },
                { id: 'corporate', name: 'Corporate Gift', hint: 'Professional quality' }
            ];
        },
        recommend(occasion, budget) {
            const P = (global.MAXIFY_PRODUCTS && global.MAXIFY_PRODUCTS.PRODUCTS) || [];
            const b = Number(budget) || 0;
            let items = occasion === 'corporate' ? P.filter(function (p) { return p.category === 'electronics'; }) : P;
            if (b > 0) items = items.filter(function (p) { return p.price <= b; });
            return items.slice(0, 4);
        }
    };

    /* ==========================================================================
       Order Service — abtraction for Order Command Center. Demo uses
       the last confirmed order from the checkout flow only.
    ========================================================================== */
    const OrderService = {
        async getOrders(userId) {
            const checkout = global.MAXIFY_CHECKOUT;
            const last = checkout ? checkout.getLastOrder() : null;
            return {
                provider: 'local',
                orders: last ? [{
                    id: last.orderId,
                    status: 'PAID',
                    items: last.items || [],
                    total: last.total,
                    estimatedDelivery: last.estimatedDelivery || null,
                    timeline: [
                        { label: 'ORDER PLACED', done: true },
                        { label: 'PAYMENT CONFIRMED', done: true },
                        { label: 'PACKED', done: false },
                        { label: 'SHIPPED', done: false },
                        { label: 'OUT FOR DELIVERY', done: false },
                        { label: 'DELIVERED', done: false }
                    ],
                    note: 'Order status is shown from the demo checkout confirmation only. Connect the Order service for live tracking.'
                }] : [],
                note: 'Order service is not connected. The last demo confirmation is shown when available.'
            };
        }
    };

    /* ==========================================================================
       Export API
    ========================================================================== */
    global.MAXIFY_SERVICES = Object.freeze({
        RecommendationEngine: RecommendationEngine,
        VisualSearchProvider: VisualSearchProvider,
        ReviewIntelligenceService: ReviewIntelligenceService,
        PriceIntelligenceService: PriceIntelligenceService,
        PredictivePriceService: PredictivePriceService,
        TrustScoreService: TrustScoreService,
        NotificationService: NotificationService,
        MemberLoungeService: MemberLoungeService,
        ShoppingMemory: ShoppingMemory,
        BundleService: BundleService,
        GiftStudioService: GiftStudioService,
        OrderService: OrderService
    });

    global.MAXIFY_MEMORY = ShoppingMemory;
})(window);