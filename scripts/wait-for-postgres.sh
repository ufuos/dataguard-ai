#!/usr/bin/env bash
# usage: wait-for-postgres.sh host:port
set -e
host=${1:-postgres:5432}
IFS=':' read -r host port <<< "$host"
until nc -z $host $port; do
echo "Waiting for Postgres at $host:$port..."
sleep 1
done