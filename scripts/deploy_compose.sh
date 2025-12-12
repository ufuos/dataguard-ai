#!/usr/bin/env bash
set -euo pipefail
# Simple deploy script using docker-compose
docker-compose pull || true
docker-compose up -d --remove-orphans --build


# run migrations & collectstatic
docker-compose exec -T backend ./scripts/migrate_and_collect.sh