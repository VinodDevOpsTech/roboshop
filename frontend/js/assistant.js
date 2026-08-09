/* Compact MAXIFY assistant launcher. Its rule-based adapter can be replaced by ConciergeService. */
(function (global) {
    'use strict';
    function parse(value) {
        const query = (value || '').toLowerCase();
        const match = query.match(/(?:under|below|₹|rs\.?|inr)\s*([\d,]+)\s*(k)?/i);
        const budget = match ? Number(match[1].replace(/,/g, '')) * (match[2] ? 1000 : 1) : null;
        const category = ['electronics', 'fashion', 'home', 'sports', 'beauty'].find((item) => query.includes(item)) || (/(headphone|laptop|phone|keyboard|mouse|speaker|camera|watch)/.test(query) ? 'electronics' : '');
        return { query, budget, category };
    }
    function recommend(value) {
        const request = parse(value);
        return global.MAXIFY_PRODUCTS.PRODUCTS.filter((product) => (!request.category || product.category === request.category) && (!request.budget || product.price <= request.budget)).slice(0, 3);
    }
    function init() {
        if (!global.MAXIFY_PRODUCTS || document.getElementById('maxifyAssistant')) return;
        const wrap = document.createElement('aside');
        wrap.id = 'maxifyAssistant';
        wrap.className = 'assistant-widget';
        wrap.innerHTML = `<section class="assistant-panel" aria-label="MAXIFY shopping assistant" hidden><button class="assistant-close" aria-label="Close assistant">×</button><p class="eyebrow">MAXIFY ASSISTANT</p><h2>How can I help you shop?</h2><p class="assistant-note">Rule-based catalog guidance. No claims are inferred.</p><div class="assistant-prompts"><button data-query="headphones under 5000">Under ₹5,000</button><button data-query="electronics for gaming">For gaming</button><button data-query="premium electronics">Premium picks</button><button data-query="gift ideas under 2000">Gift ideas</button></div><label class="sr-only" for="assistantInput">Find something for me</label><div class="assistant-input"><input id="assistantInput" placeholder="Find something for me…"><button aria-label="Search">→</button></div><div class="assistant-results" aria-live="polite"></div></section><button class="assistant-launcher" aria-label="Open shopping assistant" aria-expanded="false"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 12.5l3-2M25 12.5l-3-2M9 22l3 1.5M23 22l-3 1.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/><circle cx="16" cy="16" r="1.5" fill="currentColor"/></svg></button>`;
        document.body.appendChild(wrap);
        const panel = wrap.querySelector('.assistant-panel'); const launcher = wrap.querySelector('.assistant-launcher'); const input = wrap.querySelector('#assistantInput'); const results = wrap.querySelector('.assistant-results');
        const toggle = (open) => { panel.hidden = !open; launcher.setAttribute('aria-expanded', String(open)); if (open) input.focus(); };
        const show = (query) => {
            const items = recommend(query);
            if (!items.length) {
                results.innerHTML = '<p>No catalog items match that yet. Try a broader request.</p>';
                return;
            }
            results.innerHTML = '<p>Shortlisted from the demo catalog.</p>' + items.map((p) => `
                <div class="assistant-product" data-id="${global.MAXIFY_UTILS.escapeHtml(p.id)}">
                    <a href="product-detail.html?id=${encodeURIComponent(p.id)}" class="assistant-product-link">
                        <span>${p.image}</span>
                        <b>${global.MAXIFY_UTILS.escapeHtml(p.name)}</b>
                        <small>${global.MAXIFY_UTILS.formatRupee(p.price)}</small>
                    </a>
                    <div class="assistant-product-actions">
                        <button class="btn btn-outline btn-sm btn-shine" data-action="compare" data-id="${global.MAXIFY_UTILS.escapeHtml(p.id)}" aria-label="Compare ${global.MAXIFY_UTILS.escapeHtml(p.name)}">Compare</button>
                        <button class="btn btn-outline btn-sm btn-shine" data-action="wishlist" data-id="${global.MAXIFY_UTILS.escapeHtml(p.id)}" aria-label="Add to wishlist">♡</button>
                        <button class="btn btn-primary btn-sm btn-shine" data-action="bag" data-id="${global.MAXIFY_UTILS.escapeHtml(p.id)}" data-name="${global.MAXIFY_UTILS.escapeHtml(p.name)}" data-price="${p.price}" aria-label="Add to bag">Bag</button>
                    </div>
                </div>
            `).join('');
        };
        results.addEventListener('click', async (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const id = btn.dataset.id;
            const product = global.MAXIFY_PRODUCTS.PRODUCTS.find((p) => p.id === id);
            if (!product) return;
            if (action === 'bag') {
                await global.ROBOSHOP_CART.addItem({ productId: product.id, name: product.name, price: product.price, quantity: 1 });
                btn.textContent = 'Added';
                btn.classList.add('btn-success');
                setTimeout(() => { btn.textContent = 'Bag'; btn.classList.remove('btn-success'); }, 1500);
                await global.MAXIFY_UTILS.refreshCartBadge();
            } else if (action === 'wishlist') {
                const W = global.MAXIFY_WISHLIST;
                if (W) {
                    const items = W.getItems();
                    if (!items.find((i) => i.productId === product.id)) {
                        items.push({ productId: product.id, name: product.name, price: product.price, addedAt: Date.now() });
                        W.saveItems(items);
                    }
                }
                btn.textContent = '♥';
                btn.classList.add('btn-success');
                setTimeout(() => { btn.textContent = '♡'; btn.classList.remove('btn-success'); }, 1500);
            } else if (action === 'compare') {
                const evt = new CustomEvent('compare:add', { detail: { productId: product.id } });
                document.dispatchEvent(evt);
                btn.textContent = 'Added';
                btn.classList.add('btn-success');
                setTimeout(() => { btn.textContent = 'Compare'; btn.classList.remove('btn-success'); }, 1500);
            }
        });
        launcher.onclick = () => toggle(panel.hidden); wrap.querySelector('.assistant-close').onclick = () => toggle(false);
        wrap.querySelector('.assistant-input button').onclick = () => show(input.value);
        input.addEventListener('keydown', (event) => { if (event.key === 'Enter') show(input.value); });
        wrap.querySelectorAll('[data-query]').forEach((button) => button.onclick = () => { input.value = button.dataset.query; show(input.value); });
    }
    document.addEventListener('DOMContentLoaded', init);
    global.MAXIFY_CONCIERGE_SERVICE = Object.freeze({ recommend });
})(window);
