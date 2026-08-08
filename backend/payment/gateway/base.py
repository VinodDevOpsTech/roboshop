"""Payment gateway adapter interface.

Frontend → Payment Service → Gateway Adapter → Payment Provider
"""

from abc import ABC, abstractmethod


class PaymentGatewayAdapter(ABC):
    """Abstract adapter — implement for Razorpay, Stripe, PayU, etc."""

    @abstractmethod
    def get_payment_methods(self, context=None):
        """Return available payment method categories and options."""
        pass

    @abstractmethod
    def process_payment(self, user_id, payment_request):
        """Process a payment. Returns {success, order_id, message, provider_ref}."""
        pass

    @abstractmethod
    def validate_payment_details(self, method_category, details):
        """Validate payment details before processing. Never store CVV/PIN."""
        pass

    @abstractmethod
    def get_saved_methods(self, user_id):
        """Return tokenized saved payment methods for a user."""
        pass
