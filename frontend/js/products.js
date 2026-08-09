/**
 * MAXIFY product catalog and collections
 */
(function (global) {
    'use strict';

    const UTILS = global.MAXIFY_UTILS;

    const PRODUCTS = [
        { id: 'p1', name: 'iPhone 16 Pro', price: 119999, category: 'electronics', image: '📱', badge: 'New', collections: ['max-deals', 'trending', 'premium-picks', 'editors-picks'] },
        { id: 'p2', name: 'MacBook Air M4', price: 109999, category: 'electronics', image: '💻', collections: ['max-deals', 'best-sellers', 'premium-picks'] },
        { id: 'p3', name: 'Sony WH-1000XM5', price: 29990, category: 'electronics', image: '🎧', collections: ['trending', 'editors-picks', 'just-for-you'] },
        { id: 'p4', name: 'Apple Watch Ultra 2', price: 89900, category: 'electronics', image: '⌚', collections: ['limited-edition', 'maxify-select', 'exclusive-drops'] },
        { id: 'p5', name: 'Canon EOS R10', price: 94999, category: 'electronics', image: '📷', collections: ['new-arrivals', 'premium-picks'] },
        { id: 'p6', name: 'JBL Charge 5', price: 14999, category: 'electronics', image: '🔊', collections: ['under-1999', 'mini-deals', 'weekend-edit'] },
        { id: 'p7', name: 'PlayStation 5 Slim', price: 49990, category: 'electronics', image: '🎮', collections: ['trending', 'best-sellers', 'member-exclusives'] },
        { id: 'p8', name: 'AirPods Pro 2', price: 24900, category: 'electronics', image: '🎵', collections: ['just-for-you', 'daily-essentials'] },
        { id: 'p9', name: 'Mechanical Keyboard', price: 899, category: 'electronics', image: '⌨️', collections: ['mini-deals', 'under-999'] },
        { id: 'p10', name: 'Wireless Mouse', price: 599, category: 'electronics', image: '🖱️', collections: ['mini-deals', 'under-999', 'daily-essentials'] },
        { id: 'p11', name: 'Smart LED Bulb', price: 449, category: 'home', image: '💡', collections: ['mini-deals', 'under-999', 'daily-essentials'] },
        { id: 'p12', name: 'Power Bank 10000mAh', price: 799, category: 'electronics', image: '🔋', collections: ['mini-deals', 'under-999'] },
        { id: 'p13', name: 'Linen Blend Shirt', price: 1899, category: 'fashion', image: '👔', collections: ['maxify-select', 'seasonal', 'editors-picks'] },
        { id: 'p14', name: 'Premium Yoga Mat', price: 1299, category: 'sports', image: '🧘', collections: ['weekend-edit', 'under-1999'] },
        { id: 'p15', name: 'Skincare Set', price: 2499, category: 'beauty', image: '✨', collections: ['maxify-select', 'new-arrivals', 'premium-picks'] },
        { id: 'p16', name: 'Ceramic Planter Set', price: 1599, category: 'home', image: '🪴', collections: ['seasonal', 'under-1999'] },
    ];

    const COLLECTIONS = {
        'max-deals': { title: 'MAX Deals', tagline: 'Major premium offers', layout: 'editorial' },
        'mini-deals': { title: 'MINI Deals', tagline: 'Small prices. Unexpected finds.', layout: 'compact' },
        'maxify-select': { title: 'MAXIFY SELECT', tagline: 'Chosen for quality. Designed for you.', layout: 'exclusive' },
        'new-arrivals': { title: 'New Arrivals', tagline: 'Fresh picks just landed', layout: 'grid' },
        'limited-edition': { title: 'Limited Edition', tagline: 'Exclusive releases', layout: 'editorial' },
        'editors-picks': { title: "Editor's Picks", tagline: "The pieces we're loving this week.", layout: 'story' },
        'trending': { title: 'Trending Now', tagline: 'A current catalog edit', layout: 'grid' },
        'best-sellers': { title: 'Best Sellers', tagline: 'A focused catalog selection', layout: 'grid' },
        'just-for-you': { title: 'Just For You', tagline: 'Sign in to personalise this selection', layout: 'grid' },
        'exclusive-drops': { title: 'Exclusive Drops', tagline: 'Limited availability', layout: 'editorial' },
        'weekend-edit': { title: 'Weekend Edit', tagline: 'Leisure, refined', layout: 'compact' },
        'premium-picks': { title: 'Premium Picks', tagline: 'The finest selection', layout: 'exclusive' },
        'under-999': { title: 'Under ₹999', tagline: 'Smart finds, small prices', layout: 'compact' },
        'under-1999': { title: 'Under ₹1999', tagline: 'Quality within reach', layout: 'compact' },
        'daily-essentials': { title: 'Daily Essentials', tagline: 'Everyday, elevated', layout: 'grid' },
        'seasonal': { title: 'Seasonal Collection', tagline: 'In season now', layout: 'story' },
        'member-exclusives': { title: 'Member Exclusives', tagline: 'For MAXIFY members', layout: 'exclusive' },
        'last-chance': { title: 'Last Chance', tagline: 'Final pieces available', layout: 'editorial' },
        'coming-soon': { title: 'Coming Soon', tagline: 'Arriving shortly', layout: 'story' },
    };

    function getByCollection(slug) {
        return PRODUCTS.filter((p) => (p.collections || []).includes(slug));
    }

    function getProduct(id) {
        return PRODUCTS.find((p) => p.id === id);
    }

    function renderProductCard(product, options) {
        options = options || {};
        const compact = options.compact;
        const U = UTILS;
        const discount = product.originalPrice
            ? `<span class="product-was">${U.formatRupee(product.originalPrice)}</span>`
            : '';
        const badge = product.badge
            ? `<span class="product-badge">${U.escapeHtml(product.badge)}</span>`
            : '';

        return `
            <article class="product-card ${compact ? 'product-card--compact' : ''}" data-id="${U.escapeHtml(product.id)}">
                <div class="product-card-media">
                    <div class="product-image" aria-hidden="true">${product.image || '🛍️'}</div>
                    ${badge}
                    <button class="wishlist-btn" aria-label="Add to wishlist" title="Wishlist">♡</button>
                    <button class="quick-view-btn btn btn-outline btn-sm" data-id="${U.escapeHtml(product.id)}">Quick View</button>
                </div>
                <div class="product-info">
                    <h3 class="product-name"><a href="product-detail.html?id=${U.escapeHtml(product.id)}" class="product-name-link">${U.escapeHtml(product.name)}</a></h3>
                    <p class="product-price">${U.formatRupee(product.price)} ${discount}</p>
                    <button class="btn btn-primary btn-block btn-shine btn-premium"
                        data-action="add-to-cart"
                        data-id="${U.escapeHtml(product.id)}"
                        data-name="${U.escapeHtml(product.name)}"
                        data-price="${product.price}">
                        Add to Bag
                    </button>
                </div>
            </article>
        `;
    }

    function renderCollectionSection(slug, options) {
        const meta = COLLECTIONS[slug];
        if (!meta) return '';
        const products = getByCollection(slug).slice(0, options?.limit || 4);
        if (products.length === 0 && slug !== 'coming-soon') return '';

        const layoutClass = 'collection-' + (meta.layout || 'grid');
        const cards = slug === 'coming-soon'
            ? '<p class="collection-coming-soon">New collections arriving soon. Stay tuned.</p>'
            : products.map((p) => renderProductCard(p, { compact: meta.layout === 'compact' })).join('');

        return `
            <section class="collection-section ${layoutClass}" id="${slug}" data-collection="${slug}">
                <div class="collection-header">
                    <div>
                        <h2 class="collection-title">${U.escapeHtml(meta.title)}</h2>
                        <p class="collection-tagline">${U.escapeHtml(meta.tagline)}</p>
                    </div>
                    <a href="collection.html?c=${slug}" class="btn btn-outline btn-premium btn-shine">Explore Collection</a>
                </div>
                <div class="product-grid ${meta.layout === 'compact' ? 'product-grid--compact' : ''}">
                    ${cards}
                </div>
            </section>
        `;
    }

    const U = UTILS;

    function bindAddToCart(container) {
        const CART = global.ROBOSHOP_CART;
        if (!container || !CART) return;

        container.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action="add-to-cart"]');
            if (!btn) return;
            try {
                await CART.addItem({
                    productId: btn.dataset.id,
                    name: btn.dataset.name,
                    price: Number(btn.dataset.price),
                    quantity: 1,
                });
                btn.textContent = 'Added';
                btn.classList.add('btn-success');
                setTimeout(() => {
                    btn.textContent = 'Add to Bag';
                    btn.classList.remove('btn-success');
                }, 1500);
                if (UTILS.refreshCartBadge) await UTILS.refreshCartBadge();
            } catch (err) {
                alert('Could not add to bag: ' + err.message);
            }
        });
    }

    global.MAXIFY_PRODUCTS = {
        PRODUCTS,
        COLLECTIONS,
        getByCollection,
        getProduct,
        renderProductCard,
        renderCollectionSection,
        bindAddToCart,
    };
})(window);
