#!/bin/sh
# wait-for-db.sh

set -e

host="$POSTGRES_HOST"
port=5432

echo "Waiting for PostgreSQL at $host:$port..."

until nc -z "$host" "$port"; do
  echo "Postgres is unavailable - sleeping"
  sleep 1
done

echo "Postgres is up - executing command"
exec "$@"
