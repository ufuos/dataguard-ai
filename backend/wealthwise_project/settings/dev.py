# wealthwise_project/settings/dev.py
from .base import *

DEBUG = True

# Local database example (can also use PostgreSQL dev DB)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv("DB_NAME", "wealthwise_dev"),
        'USER': os.getenv("DB_USER", "postgres"),
        'PASSWORD': os.getenv("DB_PASSWORD", ""),
        'HOST': os.getenv("DB_HOST", "localhost"),
        'PORT': os.getenv("DB_PORT", "5432"),
    }
}

# Optional dev-only apps
INSTALLED_APPS += [
    # 'debug_toolbar',
]

# Allow all hosts locally
ALLOWED_HOSTS = ["*"]
