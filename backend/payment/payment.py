import json
import logging
import os
import sys
import time
import uuid

import prometheus_client
import requests
from flask import Flask, Response, jsonify, request
from prometheus_client import Counter, Histogram
from rabbitmq import Publisher

from gateway import get_provider

app = Flask(__name__)
app.logger.setLevel(logging.INFO)

CART = os.getenv('CART_HOST', 'cart')
CART_PORT = os.getenv('CART_PORT', 8080)
USER = os.getenv('USER_HOST', 'user')
USER_PORT = os.getenv('USER_PORT', 8080)

PromMetrics = {
    'SOLD_COUNTER': Counter('sold_count', 'Running count of items sold'),
    'AUS': Histogram('units_sold', 'Average Unit Sale', buckets=(1, 2, 5, 10, 100)),
    'AVS': Histogram('cart_value', 'Average Value Sale', buckets=(100, 200, 500, 1000, 2000, 5000, 10000)),
}

provider = get_provider(app.logger)
publisher = Publisher(app.logger)


@app.errorhandler(Exception)
def exception_handler(err):
    app.logger.error(str(err))
    return jsonify({'error': str(err)}), 500


@app.route('/health', methods=['GET'])
def health():
    return 'OK'


@app.route('/metrics', methods=['GET'])
def metrics():
    res = []
    for m in PromMetrics.values():
        res.append(prometheus_client.generate_latest(m))
    return Response(res, mimetype='text/plain')


@app.route('/methods', methods=['GET'])
def payment_methods():
    """Return available payment methods from the configured gateway adapter."""
    amount = request.args.get('amount', 0, type=float)
    user_id = request.args.get('user_id', '')
    context = {'amount': amount, 'user_id': user_id}
    methods = provider.get_payment_methods(context)
    if user_id:
        saved = provider.get_saved_methods(user_id)
        methods['saved_methods'] = saved.get('methods', [])
    return jsonify(methods)


@app.route('/validate', methods=['POST'])
def validate_payment():
    """Validate payment details without processing."""
    data = request.get_json() or {}
    result = provider.validate_payment_details(
        data.get('method_category'),
        data.get('details', {}),
    )
    status = 200 if result.get('valid') else 400
    return jsonify(result), status


@app.route('/saved/<user_id>', methods=['GET'])
def saved_methods(user_id):
    return jsonify(provider.get_saved_methods(user_id))


@app.route('/pay/<user_id>', methods=['POST'])
def pay(user_id):
    """Process payment through the gateway adapter."""
    payload = request.get_json() or {}
    app.logger.info('Payment request for user %s', user_id)

    cart = payload.get('cart', {})
    payment_info = payload.get('payment', {})
    address = payload.get('address', {})

    amount = payment_info.get('amount') or cart.get('total', 0)
    if amount <= 0:
        return jsonify({'success': False, 'message': 'Invalid order total'}), 400

    anonymous = True
    try:
        req = requests.get(
            f'http://{USER}:{USER_PORT}/check/{user_id}',
            timeout=5,
        )
        if req.status_code == 200:
            anonymous = False
    except requests.exceptions.RequestException as err:
        app.logger.warning('User check skipped: %s', err)

    result = provider.process_payment(user_id, {
        'method_category': payment_info.get('method_category'),
        'method_type': payment_info.get('method_type'),
        'amount': amount,
        'currency': payment_info.get('currency', 'INR'),
        'details': payment_info.get('details', {}),
        'rewards_applied': payment_info.get('rewards_applied', 0),
        'gift_card_applied': payment_info.get('gift_card_applied', 0),
        'saved_method_id': payment_info.get('saved_method_id'),
    })

    if not result.get('success'):
        return jsonify({
            'success': False,
            'message': result.get('message', 'Your payment could not be completed.'),
            'retry_allowed': result.get('retry_allowed', True),
        }), 402

    order_id = result.get('order_id', 'MAX-' + str(uuid.uuid4())[:8].upper())

    item_count = _count_items(cart.get('items', []))
    PromMetrics['SOLD_COUNTER'].inc(item_count)
    PromMetrics['AUS'].observe(item_count)
    PromMetrics['AVS'].observe(amount)

    order_event = {
        'orderid': order_id,
        'user': user_id,
        'cart': cart,
        'payment': payment_info,
        'address': address,
        'provider_ref': result.get('provider_ref'),
        'amount': amount,
    }
    _queue_order(order_event)

    if not anonymous:
        try:
            requests.post(
                f'http://{USER}:{USER_PORT}/order/{user_id}',
                data=json.dumps({'orderid': order_id, 'cart': cart, 'payment': payment_info}),
                headers={'Content-Type': 'application/json'},
                timeout=5,
            )
        except requests.exceptions.RequestException as err:
            app.logger.error('Order history save failed: %s', err)

    try:
        requests.delete(
            f'http://{CART}:{CART_PORT}/cart/{user_id}',
            timeout=5,
        )
    except requests.exceptions.RequestException as err:
        app.logger.warning('Cart clear failed: %s', err)

    estimated_delivery = payload.get('estimated_delivery', '')
    return jsonify({
        'success': True,
        'order_id': order_id,
        'provider_ref': result.get('provider_ref'),
        'estimated_delivery': estimated_delivery,
        'message': 'Payment complete',
    })


def _queue_order(order):
    delay = int(os.getenv('PAYMENT_DELAY_MS', 0))
    time.sleep(delay / 1000)
    publisher.publish(order, {})


def _count_items(items):
    count = 0
    for item in items:
        qty = item.get('quantity') or item.get('qty') or 0
        sku = item.get('sku') or item.get('productId')
        if sku != 'SHIP':
            count += qty
    return count


if __name__ == '__main__':
    port = int(os.getenv('SHOP_PAYMENT_PORT', '8080'))
    app.logger.info('Payment service starting on port %s', port)
    app.run(host='0.0.0.0', port=port)
