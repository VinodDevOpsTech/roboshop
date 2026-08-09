/* MAXIFY discovery adapters. Replace these rule-based demo adapters with API services. */
(function (global) {
    'use strict';
    const catalog = global.MAXIFY_PRODUCTS.PRODUCTS;
    const U = global.MAXIFY_UTILS;
    const selected = new Set();
    const state = { query: '', category: '', budget: null };

    function parseRequest(value) {
        const text = (value || '').toLowerCase();
        const budgetMatch = text.match(/(?:under|below|₹|rs\.?|inr)\s*([\d,]+)\s*(?:k)?/i);
        let budget = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : null;
        if (budget && /\bk\b/i.test(budgetMatch[0])) budget *= 1000;
        const category = ['electronics', 'fashion', 'home', 'sports', 'beauty'].find((item) => text.includes(item)) ||
            (/(headphone|laptop|phone|keyboard|mouse|speaker|camera|watch)/.test(text) ? 'electronics' :
            (/(shoe|shirt|clothing|accessor)/.test(text) ? 'fashion' : ''));
        return { text, budget, category, purpose: /(gaming|coding|running|work|home)/.exec(text)?.[0] || '' };
    }

    function filterProducts() {
        const terms = state.query.toLowerCase().split(/\s+/).filter((x) => x.length > 2 && !/under|below|with|that|need|find|product/.test(x));
        return catalog.filter((p) => (!state.category || p.category === state.category) && (!state.budget || p.price <= state.budget) &&
            (!terms.length || terms.some((term) => (p.name + ' ' + p.category).toLowerCase().includes(term))));
    }

    function card(product) {
        return global.MAXIFY_PRODUCTS.renderProductCard(product) .replace('<article ', '<article data-discovery-product="true" ')
            .replace('</div>\n            </article>', '<button class="compare-add" data-compare-id="' + product.id + '">Add to compare</button></div></article>');
    }

    function renderResults(products) {
        document.getElementById('finderResults').innerHTML = products.map(card).join('');
        const empty = document.getElementById('finderEmpty');
        empty.hidden = products.length !== 0;
        if (!products.length) empty.innerHTML = '<strong>We couldn’t find an exact match.</strong><span>Try increasing your budget, removing a requirement, or exploring a different category.</span>';
        global.MAXIFY_PRODUCTS.bindAddToCart(document.getElementById('finderResults'));
        global.MAXIFY_INTERACTIONS && global.MAXIFY_INTERACTIONS.init();
    }

    function applyFinder(value) {
        const parsed = parseRequest(value);
        state.query = value || '';
        state.category = parsed.category || document.getElementById('categoryFilter').value;
        state.budget = parsed.budget || Number(document.getElementById('budgetFilter').value) || null;
        // Record into Smart Shopping Memory.
        if (global.MAXIFY_MEMORY && value) global.MAXIFY_MEMORY.recordSearch(value);
        document.getElementById('categoryFilter').value = state.category;
        document.getElementById('budgetFilter').value = state.budget || '';
        const tags = [['Category', state.category], ['Budget', state.budget ? U.formatRupee(state.budget) + ' or less' : 'Any'], ['Use', parsed.purpose]].filter(([, v]) => v);
        document.getElementById('finderRequirements').innerHTML = tags.map(([k, v]) => '<span><b>' + k + '</b> ' + U.escapeHtml(v) + '</span>').join('');
        renderResults(filterProducts());
    }

    function renderCompare() {
        const tray = document.getElementById('compareTray');
        const output = document.getElementById('comparisonOutput');
        const items = [...selected].map((id) => catalog.find((p) => p.id === id));
        tray.innerHTML = items.length ? items.map((p) => '<span class="compare-pill">' + U.escapeHtml(p.name) + '<button data-remove-compare="' + p.id + '" aria-label="Remove ' + U.escapeHtml(p.name) + '">×</button></span>').join('') + '<button id="clearCompare" class="btn btn-outline">Clear</button>' : '<span>Choose 2–4 products from Finder or Concierge.</span>';
        if (items.length < 2) { output.innerHTML = ''; return; }
        const lowest = items.reduce((a, b) => a.price < b.price ? a : b);
        output.innerHTML = '<div class="comparison-editorial"><div class="comparison-grid">' + items.map((p) => '<article><div class="comparison-icon">' + p.image + '</div><h3>' + U.escapeHtml(p.name) + '</h3><p>' + U.formatRupee(p.price) + '</p><small>Catalog category: ' + U.escapeHtml(p.category) + '</small></article>').join('') + '</div><div class="verdict"><p class="eyebrow">MAXIFY VERDICT</p><h3>Best value: ' + U.escapeHtml(lowest.name) + '</h3><p>It has the lowest listed catalog price among the products selected. Other product specifications are not available to compare.</p></div></div>';
    }

    function init() {
        // Record a visit for Smart Shopping Memory.
        if (global.MAXIFY_MEMORY) global.MAXIFY_MEMORY.recordVisit();

        const categories = [...new Set(catalog.map((p) => p.category))];
        document.getElementById('categoryFilter').innerHTML += categories.map((c) => '<option value="' + c + '">' + c[0].toUpperCase() + c.slice(1) + '</option>').join('');

        document.getElementById('finderForm').addEventListener('submit', (e) => { e.preventDefault(); applyFinder(document.getElementById('finderInput').value); });
        ['categoryFilter', 'budgetFilter'].forEach((id) => document.getElementById(id).addEventListener('change', () => { state.category = document.getElementById('categoryFilter').value; state.budget = Number(document.getElementById('budgetFilter').value) || null; renderResults(filterProducts()); }));
        document.getElementById('clearFinder').onclick = () => { document.getElementById('finderInput').value = ''; state.query = ''; state.category = ''; state.budget = null; document.getElementById('categoryFilter').value = ''; document.getElementById('budgetFilter').value = ''; document.getElementById('finderRequirements').innerHTML = ''; renderResults(catalog); };

        // Visual search fallback through the VisualSearchProvider abstraction.
        const visualInput = document.getElementById('visualInput');
        const dropzone = document.getElementById('visualDropzone');
        const showVisualFallback = (file) => {
            document.getElementById('visualStatus').textContent = file
                ? 'Image selected. Connect a visual-search provider to submit it and receive actual matches.'
                : 'Visual matching is not connected in this demo. Your image stays in this browser.';
        };
        if (visualInput) visualInput.onchange = (e) => showVisualFallback(e.target.files[0]);
        if (dropzone) {
            ['dragenter', 'dragover'].forEach((eventName) => dropzone.addEventListener(eventName, (e) => { e.preventDefault(); dropzone.classList.add('is-dragging'); }));
            ['dragleave', 'drop'].forEach((eventName) => dropzone.addEventListener(eventName, (e) => { e.preventDefault(); dropzone.classList.remove('is-dragging'); }));
            dropzone.addEventListener('drop', (e) => showVisualFallback(e.dataTransfer.files[0]));
        }

        document.addEventListener('click', (e) => {
            const add = e.target.closest('[data-compare-id]');
            if (add) { if (selected.has(add.dataset.compareId)) selected.delete(add.dataset.compareId); else if (selected.size < 4) selected.add(add.dataset.compareId); renderCompare(); }
            const remove = e.target.closest('[data-remove-compare]');
            if (remove) { selected.delete(remove.dataset.removeCompare); renderCompare(); }
            if (e.target.id === 'clearCompare') { selected.clear(); renderCompare(); }
        });

        const user = global.ROBOSHOP_AUTH && global.ROBOSHOP_AUTH.getUser && global.ROBOSHOP_AUTH.getUser();
        const memory = global.MAXIFY_MEMORY ? global.MAXIFY_MEMORY.getSignals() : {};
        const personalTitle = document.getElementById('personalTitle');
        const personalCopy = document.getElementById('personalCopy');
        if (memory && memory.lastSearch) {
            if (personalTitle) personalTitle.textContent = 'WELCOME BACK';
            if (personalCopy) personalCopy.textContent = 'Your recent search was "' + memory.lastSearch + '". Continue where you left off.';
        }
        const personalResults = document.getElementById('personalResults');
        personalResults.innerHTML = catalog.slice(0, 4).map(card).join('');
        global.MAXIFY_PRODUCTS.bindAddToCart(personalResults);

        document.getElementById('rewardsCard').innerHTML = user ? '<h3>Rewards service not connected</h3><p>Your MAX Points, tier and eligible checkout redemption will appear here once account rewards data is available.</p>' : '<h3>Sign in to see your Rewards</h3><p>MAX Points and membership status are only shown from a connected account—never as a placeholder balance.</p><a class="btn btn-outline" href="index.html">Sign in from home</a>';

        renderResults(catalog); renderCompare();

        const query = new URLSearchParams(window.location.search).get('q');
        if (query) { document.getElementById('finderInput').value = query; applyFinder(query); }
    }

    document.addEventListener('DOMContentLoaded', init);
})(window);