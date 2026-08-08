"""Stub payment provider for development and gateway integration testing.

Does NOT simulate real payment processing — returns structured method metadata
and accepts test payments when PAYMENT_STUB_SUCCESS=true (default).
Replace with a real adapter (Razorpay, Stripe) in production.
"""

import os
import uuid

from gateway.base import PaymentGatewayAdapter

INDIAN_BANKS = [
    {'id': 'hdfc', 'name': 'HDFC Bank'},
    {'id': 'icici', 'name': 'ICICI Bank'},
    {'id': 'sbi', 'name': 'State Bank of India'},
    {'id': 'axis', 'name': 'Axis Bank'},
    {'id': 'kotak', 'name': 'Kotak Mahindra Bank'},
    {'id': 'pnb', 'name': 'Punjab National Bank'},
    {'id': 'bob', 'name': 'Bank of Baroda'},
    {'id': 'canara', 'name': 'Canara Bank'},
    {'id': 'idfc', 'name': 'IDFC First Bank'},
    {'id': 'yes', 'name': 'Yes Bank'},
]

UPI_APPS = [
    {'id': 'gpay', 'name': 'Google Pay'},
    {'id': 'phonepe', 'name': 'PhonePe'},
    {'id': 'paytm', 'name': 'Paytm'},
    {'id': 'bhim', 'name': 'BHIM UPI'},
]

CARD_NETWORKS = [
    {'id': 'visa', 'name': 'Visa'},
    {'id': 'mastercard', 'name': 'Mastercard'},
    {'id': 'amex', 'name': 'American Express'},
    {'id': 'rupay', 'name': 'RuPay'},
]

WALLETS = [
    {'id': 'paytm_wallet', 'name': 'Paytm Wallet'},
    {'id': 'amazon_pay', 'name': 'Amazon Pay'},
    {'id': 'mobikwik', 'name': 'MobiKwik'},
]

BNPL = [
    {'id': 'simpl', 'name': 'Simpl'},
    {'id': 'lazypay', 'name': 'LazyPay'},
]


class StubPaymentProvider(PaymentGatewayAdapter):
    def __init__(self, logger):
        self.logger = logger
        self.stub_success = os.getenv('PAYMENT_STUB_SUCCESS', 'true').lower() == 'true'

    def get_payment_methods(self, context=None):
        context = context or {}
        amount = context.get('amount', 0)
        cod_eligible = amount > 0 and amount <= 50000

        return {
            'currency': 'INR',
            'categories': [
                {
                    'id': 'upi',
                    'name': 'Pay with UPI',
                    'tagline': 'Fast • Secure • Instant',
                    'options': {
                        'modes': ['upi_id', 'qr_code', 'upi_intent'],
                        'apps': UPI_APPS,
                    },
                },
                {
                    'id': 'cards',
                    'name': 'Cards',
                    'tagline': 'Credit / Debit',
                    'options': {
                        'types': ['credit', 'debit'],
                        'networks': CARD_NETWORKS,
                        'emi_available': amount >= 3000,
                    },
                },
                {
                    'id': 'netbanking',
                    'name': 'Net Banking',
                    'tagline': 'Choose your bank',
                    'options': {
                        'banks': INDIAN_BANKS,
                        'search_enabled': True,
                    },
                },
                {
                    'id': 'wallets',
                    'name': 'Digital Wallets',
                    'tagline': 'Pay from your wallet balance',
                    'options': {'providers': WALLETS},
                },
                {
                    'id': 'bnpl',
                    'name': 'Buy Now Pay Later',
                    'tagline': 'Split your payment',
                    'options': {'providers': BNPL},
                },
                {
                    'id': 'emi',
                    'name': 'EMI',
                    'tagline': 'Easy monthly instalments',
                    'options': {
                        'available': amount >= 3000,
                        'types': ['credit_card_emi', 'debit_card_emi'],
                    },
                },
                {
                    'id': 'cod',
                    'name': 'Cash on Delivery',
                    'tagline': 'Pay when your order arrives',
                    'options': {'eligible': cod_eligible},
                },
                {
                    'id': 'gift_card',
                    'name': 'MAXIFY Gift Card',
                    'tagline': 'Redeem your gift card balance',
                    'options': {'partial_allowed': True},
                },
                {
                    'id': 'rewards',
                    'name': 'MAXIFY Rewards',
                    'tagline': 'Use your reward points',
                    'options': {'partial_allowed': True},
                },
                {
                    'id': 'international',
                    'name': 'International Payments',
                    'tagline': 'Visa / Mastercard international cards',
                    'options': {
                        'networks': [
                            {'id': 'visa_intl', 'name': 'Visa International'},
                            {'id': 'mc_intl', 'name': 'Mastercard International'},
                        ],
                    },
                },
            ],
        }

    def get_saved_methods(self, user_id):
        return {'methods': []}

    def validate_payment_details(self, method_category, details):
        details = details or {}
        if method_category == 'upi':
            upi_id = details.get('upi_id', '')
            if details.get('mode') == 'upi_id' and ('@' not in upi_id or len(upi_id) < 5):
                return {'valid': False, 'message': 'Enter a valid UPI ID'}
        if method_category == 'cards':
            last4 = details.get('last4', '')
            if not last4 or len(str(last4)) != 4:
                return {'valid': False, 'message': 'Enter valid card details'}
        if method_category == 'netbanking':
            if not details.get('bank_id'):
                return {'valid': False, 'message': 'Select a bank'}
        return {'valid': True}

    def process_payment(self, user_id, payment_request):
        category = payment_request.get('method_category')
        amount = payment_request.get('amount', 0)

        if amount <= 0:
            return {'success': False, 'message': 'Invalid payment amount'}

        validation = self.validate_payment_details(category, payment_request.get('details', {}))
        if not validation.get('valid'):
            return {'success': False, 'message': validation.get('message', 'Invalid details')}

        if not self.stub_success:
            return {
                'success': False,
                'message': 'Your payment could not be completed.',
                'retry_allowed': True,
            }

        order_id = 'MAX-' + str(uuid.uuid4())[:8].upper()
        provider_ref = 'stub_' + str(uuid.uuid4())[:12]

        self.logger.info('Stub payment processed: user=%s order=%s amount=%s', user_id, order_id, amount)

        return {
            'success': True,
            'order_id': order_id,
            'provider_ref': provider_ref,
            'message': 'Payment complete',
        }
