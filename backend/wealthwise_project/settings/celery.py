# wealthwise_project/settings/celery.py
from celery import Celery
import os

# Set default Django settings module for Celery
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'wealthwise_project.settings.dev')  # or prod

app = Celery('wealthwise_project')

# Read config from Django settings, using CELERY_ namespace
app.config_from_object('django.conf:settings', namespace='CELERY')

# Auto-discover tasks in all installed apps
app.autodiscover_tasks()
