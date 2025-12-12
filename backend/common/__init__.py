"""
Common utilities, mixins, permissions, and response helpers for the project.

Usage examples:

from common import utils, mixins, responses, permissions

# utils
data = utils.generate_uuid()

# mixins
class MyView(mixins.LoggingMixin, View):
    ...

# responses
return responses.success_response(data={"hello": "world"})

# permissions
if permissions.is_admin(user):
    ...
"""
from . import utils
from . import mixins
from . import responses


__all__ = ["utils", "mixins", "responses", "permissions"]
