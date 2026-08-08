from gateway.base import PaymentGatewayAdapter
from gateway.stub_provider import StubPaymentProvider

__all__ = ['PaymentGatewayAdapter', 'StubPaymentProvider', 'get_provider']


def get_provider(logger):
    """Factory — swap StubPaymentProvider for Razorpay/Stripe adapter later."""
    provider_name = __import__('os').getenv('PAYMENT_PROVIDER', 'stub')
    if provider_name == 'stub':
        return StubPaymentProvider(logger)
    return StubPaymentProvider(logger)
