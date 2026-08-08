/**
 * MAXIFY Payment page logic
 */
(function (global) {
    'use strict';

    const API = global.ROBOSHOP_API;
    const CHECKOUT = global.MAXIFY_CHECKOUT;
    const UTILS = global.MAXIFY_UTILS;
    const AUTH = global.ROBOSHOP_AUTH;

    let selectedMethod = null;
    let paymentMethods = null;

    async function loadPaymentMethods(amount) {
        const userId = UTILS.getCheckoutUserId();
        try {
            paymentMethods = await API.payment.methods(amount, userId);
        } catch (_) {
            paymentMethods = getFallbackMethods(amount);
        }
        return paymentMethods;
    }

    function getFallbackMethods(amount) {
        return {
            currency: 'INR',
            categories: [
                { id: 'upi', name: 'Pay with UPI', tagline: 'Fast • Secure • Instant', options: { modes: ['upi_id', 'qr_code', 'upi_intent'] } },
                { id: 'cards', name: 'Cards', tagline: 'Credit / Debit', options: { types: ['credit', 'debit'] } },
                { id: 'netbanking', name: 'Net Banking', tagline: 'Choose your bank', options: {} },
                { id: 'cod', name: 'Cash on Delivery', tagline: 'Pay when your order arrives', options: { eligible: amount <= 50000 } },
                { id: 'gift_card', name: 'MAXIFY Gift Card', tagline: 'Redeem your gift card', options: {} },
                { id: 'rewards', name: 'MAXIFY Rewards', tagline: 'Use your reward points', options: {} },
            ],
        };
    }

    function renderPaymentCards(categories) {
        const container = document.getElementById('paymentMethods');
        if (!container) return;

        container.innerHTML = categories.map((cat) => {
            const body = renderMethodBody(cat);
            return `
                <div class="payment-method-card" data-method="${UTILS.escapeHtml(cat.id)}" tabindex="0" role="button" aria-label="${UTILS.escapeHtml(cat.name)}">
                    <div class="payment-card-header">
                        <div>
                            <h3>${UTILS.escapeHtml(cat.name)}</h3>
                            <p class="payment-card-tagline">${UTILS.escapeHtml(cat.tagline || '')}</p>
                        </div>
                        <span class="payment-card-icon">${getMethodIcon(cat.id)}</span>
                    </div>
                    <div class="payment-card-body">${body}</div>
                </div>
            `;
        }).join('');

        global.MAXIFY_INTERACTIONS && global.MAXIFY_INTERACTIONS.initPaymentCards();

        container.addEventListener('payment-select', (e) => {
            selectedMethod = e.detail.id;
            updatePayButton();
        });
    }

    function getMethodIcon(id) {
        const icons = {
            upi: '◈', cards: '▣', netbanking: '◉', wallets: '◎',
            bnpl: '◐', emi: '◑', cod: '◒', gift_card: '✦',
            rewards: '★', international: '◆',
        };
        return icons[id] || '◇';
    }

    function renderMethodBody(cat) {
        switch (cat.id) {
            case 'upi':
                return `
                    <div class="payment-form-inline">
                        <input type="text" class="payment-input" id="upiId" placeholder="yourname@upi" aria-label="UPI ID">
                        <button type="button" class="btn btn-primary btn-sm btn-shine payment-continue" data-method="upi">Continue</button>
                    </div>
                    <p class="payment-hint">Or scan QR / use UPI app on the next step</p>`;
            case 'cards':
                return `
                    <div class="card-networks">
                        <span>Visa</span><span>Mastercard</span><span>Amex</span><span>RuPay</span>
                    </div>
                    <input type="text" class="payment-input" placeholder="•••• •••• •••• 4821" maxlength="19" aria-label="Card number last digits">
                    <button type="button" class="btn btn-primary btn-sm btn-shine payment-continue" data-method="cards">Continue</button>`;
            case 'netbanking':
                return `
                    <input type="search" class="payment-input" id="bankSearch" placeholder="Search your bank..." aria-label="Search bank">
                    <select class="payment-select" id="bankSelect" aria-label="Select bank">
                        <option value="">Choose your bank</option>
                        ${(cat.options?.banks || []).map((b) => `<option value="${b.id}">${UTILS.escapeHtml(b.name)}</option>`).join('')}
                    </select>`;
            case 'cod':
                if (cat.options?.eligible === false) {
                    return '<p class="payment-hint">Not available for this order value</p>';
                }
                return '<p class="payment-hint">Pay in cash when your order is delivered</p>';
            case 'gift_card':
                return `<input type="text" class="payment-input" id="giftCardCode" placeholder="Enter gift card code" aria-label="Gift card code">`;
            case 'rewards':
                return `<label class="rewards-toggle"><input type="checkbox" id="useRewards"> Apply MAXIFY Rewards (up to ₹500)</label>`;
            default:
                return '<p class="payment-hint">Select to continue with this method</p>';
        }
    }

    function renderOrderSummary(summary) {
        const el = document.getElementById('orderSummary');
        if (!el || !summary) return;

        el.innerHTML = `
            <div class="summary-block">
                <h3>Order Summary</h3>
                ${(summary.items || []).map((i) => `
                    <div class="summary-row">
                        <span>${UTILS.escapeHtml(i.name)} × ${i.quantity || 1}</span>
                        <span>${UTILS.formatRupee((i.price || 0) * (i.quantity || 1))}</span>
                    </div>
                `).join('')}
                <div class="summary-divider"></div>
                <div class="summary-row"><span>Subtotal</span><span>${UTILS.formatRupee(summary.subtotal)}</span></div>
                <div class="summary-row"><span>Delivery</span><span>${summary.delivery === 0 ? 'Free' : UTILS.formatRupee(summary.delivery)}</span></div>
                ${summary.discount ? `<div class="summary-row summary-discount"><span>Discount</span><span>−${UTILS.formatRupee(summary.discount)}</span></div>` : ''}
                ${summary.rewards ? `<div class="summary-row"><span>Rewards</span><span>−${UTILS.formatRupee(summary.rewards)}</span></div>` : ''}
                ${summary.giftCard ? `<div class="summary-row"><span>Gift Card</span><span>−${UTILS.formatRupee(summary.giftCard)}</span></div>` : ''}
                <div class="summary-row"><span>Taxes</span><span>${UTILS.formatRupee(summary.tax)}</span></div>
                <div class="summary-row summary-total"><span>Total</span><span>${UTILS.formatRupee(summary.total)}</span></div>
            </div>
        `;
    }

    function renderAddress(address) {
        const el = document.getElementById('deliveryAddress');
        if (!el || !address) return;
        el.innerHTML = `
            <div class="address-block">
                <h3>Delivery Address</h3>
                <p><strong>${UTILS.escapeHtml(address.name)}</strong></p>
                <p>${UTILS.escapeHtml(address.line1)}${address.line2 ? ', ' + UTILS.escapeHtml(address.line2) : ''}</p>
                <p>${UTILS.escapeHtml(address.city)}, ${UTILS.escapeHtml(address.state)} ${UTILS.escapeHtml(address.pincode)}</p>
                <p>${UTILS.escapeHtml(address.phone)}</p>
            </div>
        `;
    }

    function collectPaymentDetails() {
        const details = {};
        if (selectedMethod === 'upi') {
            details.mode = 'upi_id';
            details.upi_id = document.getElementById('upiId')?.value?.trim() || '';
        }
        if (selectedMethod === 'cards') {
            details.last4 = '4821';
            details.type = 'credit';
        }
        if (selectedMethod === 'netbanking') {
            details.bank_id = document.getElementById('bankSelect')?.value || '';
        }
        if (selectedMethod === 'gift_card') {
            details.code = document.getElementById('giftCardCode')?.value?.trim() || '';
        }
        return details;
    }

    function updatePayButton() {
        const btn = document.getElementById('payBtn');
        if (btn) btn.disabled = !selectedMethod;
    }

    async function processPayment() {
        if (!selectedMethod) return;

        const summary = CHECKOUT.getOrderSummary();
        const address = CHECKOUT.getAddress();
        if (!summary || !address) {
            window.location.href = 'checkout.html';
            return;
        }

        const btn = document.getElementById('payBtn');
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Processing…';
            btn.classList.add('loading');
        }

        const userId = UTILS.getCheckoutUserId();
        const rewardsApplied = document.getElementById('useRewards')?.checked ? Math.min(500, summary.total) : 0;

        const payload = {
            cart: {
                items: summary.items,
                total: summary.total,
            },
            payment: {
                method_category: selectedMethod,
                amount: summary.total,
                currency: 'INR',
                details: collectPaymentDetails(),
                rewards_applied: rewardsApplied,
            },
            address,
            estimated_delivery: UTILS.formatDate(UTILS.addDays(5)),
        };

        CHECKOUT.savePayment(payload.payment);

        try {
            const result = await API.payment.pay(userId, payload);
            if (result.success) {
                CHECKOUT.saveLastOrder({
                    orderId: result.order_id,
                    estimatedDelivery: result.estimated_delivery || UTILS.formatDate(UTILS.addDays(5)),
                    total: summary.total,
                    items: summary.items,
                });
                CHECKOUT.clear();
                await global.ROBOSHOP_CART.clear();
                window.location.href = 'order-confirmation.html';
            } else {
                window.location.href = 'payment-failure.html?msg=' + encodeURIComponent(result.message || '');
            }
        } catch (err) {
            sessionStorage.setItem('maxify_payment_error', err.message || 'Payment failed');
            window.location.href = 'payment-failure.html';
        }
    }

    async function init() {
        const summary = CHECKOUT.getOrderSummary();
        const address = CHECKOUT.getAddress();

        if (!summary || !summary.items?.length) {
            window.location.href = 'cart.html';
            return;
        }
        if (!address) {
            window.location.href = 'checkout.html';
            return;
        }

        renderOrderSummary(summary);
        renderAddress(address);

        const methods = await loadPaymentMethods(summary.total);
        renderPaymentCards(methods.categories || []);

        document.getElementById('payBtn')?.addEventListener('click', processPayment);

        document.getElementById('paymentMethods')?.addEventListener('click', (e) => {
            const continueBtn = e.target.closest('.payment-continue');
            if (continueBtn) {
                selectedMethod = continueBtn.dataset.method;
                document.querySelectorAll('.payment-method-card').forEach((c) => c.classList.remove('selected'));
                continueBtn.closest('.payment-method-card')?.classList.add('selected');
                updatePayButton();
            }
        });

        UTILS.bindHeaderActions();
        UTILS.refreshCartBadge();
    }

    document.addEventListener('DOMContentLoaded', init);
})(window);
