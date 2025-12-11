# ===========================================
# WealthWise AI Agent – Backend Dockerfile
# ===========================================

FROM python:3.10.12-slim

# Environment sanity
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PIP_NO_CACHE_DIR=1
ENV POETRY_VERSION=1.8.3

# System deps
RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    libpq-dev \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install Poetry
RUN pip install --upgrade pip \
    && pip install poetry==${POETRY_VERSION}

# Set workdir
WORKDIR /app

# Copy dependency files first (layer caching)
COPY pyproject.toml poetry.lock constraints.txt /app/

# Install dependencies using Poetry + constraints
RUN poetry export \
      --without-hashes \
      --format requirements.txt \
      --output requirements.txt \
    && pip install \
      --requirement requirements.txt \
      --constraint constraints.txt

# Copy application code
COPY . /app

# Collect static (optional)
# RUN python manage.py collectstatic --noinput

# Expose Django port
EXPOSE 8000

# Entrypoint
ENTRYPOINT ["bash", "entrypoint.sh"]
