#!/usr/bin/env bash
set -e
cd /app/backend || exit 1
python manage.py migrate --noinput
python manage.py collectstatic --noinput