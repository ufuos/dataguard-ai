# Step 1: Use an official Python runtime as a parent image
# Using a specific version (3.11) ensures AI packages don't break due to Python 3.12+ incompatibilities
FROM python:3.12-slim

# Step 2: Set environment variables
# Prevents Python from writing pyc files to disc
ENV PYTHONDONTWRITEBYTECODE=1
# Prevents Python from buffering stdout and stderr
ENV PYTHONUNBUFFERED=1

# Step 3: Set the working directory inside the container
WORKDIR /app

# Step 4: Install system dependencies needed for AI agents and compiling packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Step 5: Install Python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Step 6: Copy the rest of your application code into the container
COPY . /app/

# Step 7: Expose the port Django runs on
EXPOSE 8000

# Step 8: The command to run the application
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]