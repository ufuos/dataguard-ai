FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# System deps
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Create dirs for volumes
RUN mkdir -p /app/staticfiles /app/media

# Collect static at build time
RUN python manage.py collectstatic --noinput

CMD ["gunicorn", "wealthwise_project.wsgi:application", "--bind", "0.0.0.0:8000"]
