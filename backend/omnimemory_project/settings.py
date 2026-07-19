"""
Django settings for omnimemory_project project.
Modified for Production Deployment on Alibaba Cloud.
"""

import environ
import os
from pathlib import Path

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Initialize environment variables with baseline defaults
env = environ.Env(
    DJANGO_DEBUG=(bool, False),
    DJANGO_SECRET_KEY=(str, 'fallback-insecure-key-change-me'),
    DJANGO_ALLOWED_HOSTS=(list, ['47.237.143.106', 'localhost', '127.0.0.1']),
    QWEN_API_KEY=(str, None),
    QWEN_BASE_URL=(str, "https://dashscope.aliyuncs.com/compatible-mode/v1"),
    QWEN_MODEL=(str, "qwen-plus"),
    FRONTEND_URL=(str, "http://localhost:3000")
)

# Read the local .env file if it exists
environ.Env.read_env(os.path.join(BASE_DIR, '.env'))

# Core Security Configurations
SECRET_KEY = env('DJANGO_SECRET_KEY')
DEBUG = env('DJANGO_DEBUG')
ALLOWED_HOSTS = env('DJANGO_ALLOWED_HOSTS')

# Qwen AI Configuration Settings (For LangGraph / LangChain inference orchestration)
QWEN_API_KEY = env('QWEN_API_KEY')
QWEN_BASE_URL = env('QWEN_BASE_URL')
QWEN_MODEL = env('QWEN_MODEL')

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third-party Extensions
    'drf_spectacular',
    'rest_framework',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',

    # Local Engine Applications
    'api', 
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware',  # Hooked before CommonMiddleware to process CORS headers
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'omnimemory_project.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'omnimemory_project.wsgi.application'

# Production Database Routing Configuration (Connects directly to the dedicated 'db' Docker container)
DATABASES = {
    "default": env.db_url('DATABASE_URL', default=f"postgres://{env('DB_USER')}:{env('DB_PASSWORD')}@{env('DB_HOST')}:{env('DB_PORT')}/{env('DB_NAME')}")
}

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static files management
STATIC_URL = 'static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')

# REST Framework Configuration Engine
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
}

# Also add CORS settings if your frontend needs to talk to this backend
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # Your local development frontend
    # Add your production frontend domain here later!
]

# dynamic wildcard matching for Alibaba cloud domain internal IPs or public domains
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^https://.*\.aliyuncs\.com$",
]