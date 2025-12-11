# wealthwise_project/settings/__init__.py

# This allows you to import settings like:
# from django.conf import settings
# It also makes 'settings' a Python package.

from .base import *

# Optional: Override with environment-specific settings
# import os
# if os.getenv("DJANGO_ENV") == "production":
#     from .prod import *
# else:
#     from .dev import *
