# backend/api_v1/throttles.py
from rest_framework.throttling import UserRateThrottle, AnonRateThrottle, SimpleRateThrottle
from django.conf import settings


class BurstRateThrottle(SimpleRateThrottle):
    """
    Short burst throttle for very frequent requests (useful for endpoints that should
    limit spikes). Default rate can be set in settings as API_V1_BURST_RATE, e.g. '20/min'.
    """
    scope = "api_v1_burst"

    def get_cache_key(self, request, view):
        # Use user pk when available, otherwise ip-based (Anonymous)
        if request.user and request.user.is_authenticated:
            ident = request.user.pk
        else:
            ident = self.get_ident(request)
        return self.cache_format % {"scope": self.scope, "ident": ident}


class SustainedRateThrottle(UserRateThrottle):
    """
    Longer-term throttle for sustained request limits. Default rate can be set
    in settings as API_V1_SUSTAINED_RATE, e.g. '1000/day'.
    """
    scope = "api_v1_sustained"


class AnonBurstThrottle(AnonRateThrottle):
    """
    Anonymous client burst throttle.
    """
    scope = "api_v1_anon_burst"
