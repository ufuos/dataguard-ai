# wealthwise_project/settings/prod.py
from .base import *

DEBUG = False

# PostgreSQL production database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv("DB_NAME"),
        'USER': os.getenv("DB_USER"),
        'PASSWORD': os.getenv("DB_PASSWORD"),
        'HOST': os.getenv("DB_HOST"),
        'PORT': os.getenv("DB_PORT"),
    }
}

# Must specify allowed hosts in .env
ALLOWED_HOSTS = os.getenv("ALLOWED_HOSTS", "").split(",")
